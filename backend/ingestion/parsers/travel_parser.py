import csv
import io
import re
import math
import datetime
from .base import BaseParser

class TravelParser(BaseParser):
    """
    Parser for business travel expenses (Concur-style CSVs).
    Supports airport IATA code extraction, Haversine distance calculations,
    cabin class detection, round-trip detection, and expense routing.
    """
    HEADER_MAP = {
        "report name": "report_name",
        "employee name": "employee",
        "employee": "employee",
        "expense type": "expense_type",
        "expense_type": "expense_type",
        "category": "expense_type",
        "transaction date": "activity_date",
        "expense date": "activity_date",
        "activity date": "activity_date",
        "activity_date": "activity_date",
        "date": "activity_date",
        "description": "description",
        "business purpose": "description",
        "amount": "amount",
        "amount in usd": "amount",
        "quantity": "quantity",
        "nights": "quantity",
        "days": "quantity",
        "unit": "unit",
    }

    # Reference coordinates for common airports to calculate Haversine distance
    AIRPORT_COORDS = {
        "LHR": (51.4700, -0.4543),    # London Heathrow
        "JFK": (40.6398, -73.7781),   # New York JFK
        "CDG": (49.0097, 2.5479),     # Paris Charles de Gaulle
        "FRA": (50.0379, 8.5622),     # Frankfurt
        "MUC": (48.3537, 11.7861),    # Munich
        "SFO": (37.6190, -122.3749),  # San Francisco
        "LAX": (33.9416, -118.4085),  # Los Angeles
        "SIN": (1.3644, 103.9915),    # Singapore Changi
        "HND": (35.5494, 139.7798),   # Tokyo Haneda
        "BOM": (19.0896, 72.8656),    # Mumbai Chhatrapati Shivaji
        "DEL": (28.5562, 77.1000),    # Delhi Indira Gandhi
        "BLR": (13.1986, 77.7066),    # Bengaluru Kempegowda
        "DXB": (25.2532, 55.3657),    # Dubai
        "SYD": (-33.9461, 151.1772),  # Sydney Kingsford Smith
    }

    def parse(self):
        content_str = self.file_content
        if isinstance(content_str, bytes):
            content_str = content_str.decode("utf-8-sig")

        first_line = content_str.split("\n")[0] if content_str else ""
        delimiter = ";" if ";" in first_line else ","

        f = io.StringIO(content_str)
        reader = csv.reader(f, delimiter=delimiter)

        try:
            headers = next(reader)
        except StopIteration:
            return []

        # Standardize headers
        standardized_headers = []
        for h in headers:
            h_clean = h.strip().lower()
            mapped = self.HEADER_MAP.get(h_clean, h_clean)
            standardized_headers.append(mapped)

        parsed_rows = []

        for row in reader:
            if not row or all(not val.strip() for val in row):
                continue

            if len(row) < len(standardized_headers):
                row += [""] * (len(standardized_headers) - len(row))

            row_dict = dict(zip(standardized_headers, row))

            expense_type = row_dict.get("expense_type", "").strip()
            desc = row_dict.get("description", "").strip()
            qty_raw = row_dict.get("quantity", "1")
            qty = self.parse_numeric(qty_raw) or 1.0

            activity_date = self.parse_date(row_dict.get("activity_date", ""))
            amount = self.parse_numeric(row_dict.get("amount", "0"))

            # Route category and execute parsing based on category
            mapped_category = self.route_expense_type(expense_type)

            original_unit = row_dict.get("unit", "").strip()
            quantity = qty
            unit = original_unit
            cabin_class = "Economy"
            round_trip = False
            distance_km = 0.0
            airport_pair = ""

            if mapped_category == "Airfare":
                # Airfare: detect flight distance from IATA, cabin class, round trip
                round_trip = self.detect_round_trip(desc)
                cabin_class = self.detect_cabin_class(desc)
                origin, destination = self.extract_iata_codes(desc)
                
                if origin and destination:
                    airport_pair = f"{origin}-{destination}"
                    distance_km = self.calculate_flight_distance(origin, destination, round_trip)
                
                # For flights, the quantity is the person-kilometers (pkm)
                quantity = distance_km if distance_km > 0 else 500.0  # 500km fallback
                unit = "pkm"
                if distance_km == 0:
                    # Mark that distance is estimated fallback
                    row_dict["missing_distance"] = "true"

            elif mapped_category == "Hotel":
                # Hotel: quantity is the number of nights (default to 1 if 0)
                quantity = qty if qty > 0 else 1.0
                unit = "nights"
                # Extract region/country from description for hotel emissions if present
                # Default to UK or US if not specified, we check description
                pass

            elif mapped_category == "Ground":
                # Ground: quantity is kilometers. If original unit is miles, convert!
                quantity = qty
                unit = "km"
                if "mile" in original_unit.lower() or "mi" in original_unit.lower():
                    quantity = qty * 1.60934
                    unit = "km"
                elif not original_unit:
                    # Fallback to km
                    unit = "km"

            parsed_rows.append({
                "raw_data": row_dict,
                "expense_type": expense_type,
                "mapped_category": mapped_category,
                "description": desc,
                "amount": amount,
                "quantity": quantity,
                "unit": unit,
                "original_quantity": qty,
                "original_unit": original_unit or "units",
                "activity_date": activity_date,
                "cabin_class": cabin_class,
                "round_trip": round_trip,
                "distance_km": distance_km,
                "airport_pair": airport_pair,
            })

        return parsed_rows

    def route_expense_type(self, expense_type):
        et_lower = expense_type.lower()
        if "air" in et_lower or "flight" in et_lower or "aviation" in et_lower:
            return "Airfare"
        if "hotel" in et_lower or "lodging" in et_lower or "stay" in et_lower or "accommodation" in et_lower:
            return "Hotel"
        if "taxi" in et_lower or "car" in et_lower or "ground" in et_lower or "mileage" in et_lower or "transit" in et_lower or "train" in et_lower:
            return "Ground"
        return "Ground"  # Default fallback

    def extract_iata_codes(self, desc):
        """
        Extracts two 3-letter IATA airport codes from description.
        E.g. 'Flight LHR to JFK' -> ('LHR', 'JFK')
        """
        # Find all 3-letter capital sequences
        codes = re.findall(r"\b([A-Z]{3})\b", desc)
        if len(codes) >= 2:
            return codes[0], codes[1]
        
        # Try case-insensitive matching
        codes_lower = re.findall(r"\b([a-zA-Z]{3})\b", desc)
        if len(codes_lower) >= 2:
            c1, c2 = codes_lower[0].upper(), codes_lower[1].upper()
            # Verify if they are valid common IATA codes
            if c1 in self.AIRPORT_COORDS or c2 in self.AIRPORT_COORDS:
                return c1, c2
        return None, None

    def calculate_flight_distance(self, origin, destination, round_trip):
        if origin not in self.AIRPORT_COORDS or destination not in self.AIRPORT_COORDS:
            return 0.0
        
        lat1, lon1 = self.AIRPORT_COORDS[origin]
        lat2, lon2 = self.AIRPORT_COORDS[destination]

        # Haversine distance
        dlat = math.radians(lat2 - lat1)
        dlon = math.radians(lon2 - lon1)
        a = math.sin(dlat / 2)**2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon / 2)**2
        c = 2 * math.asin(math.sqrt(a))
        distance = 6371.0 * c  # Earth radius in km

        if round_trip:
            distance *= 2.0

        return distance

    def detect_round_trip(self, desc):
        desc_lower = desc.lower()
        if "round" in desc_lower or "rt" in desc_lower or "return" in desc_lower or "rnd" in desc_lower:
            return True
        return False

    def detect_cabin_class(self, desc):
        desc_lower = desc.lower()
        if "business" in desc_lower or "c-class" in desc_lower:
            return "Business"
        if "first" in desc_lower or "f-class" in desc_lower:
            return "First"
        if "premium" in desc_lower or "prem" in desc_lower:
            return "Premium Economy"
        return "Economy"  # default

    def parse_numeric(self, val):
        if not val:
            return 0.0
        val = str(val).strip()
        if "," in val:
            if "." in val:
                val = val.replace(",", "")
            else:
                parts = val.split(",")
                if len(parts[-1]) in [1, 2]:
                    val = val.replace(",", ".")
                else:
                    val = val.replace(",", "")
        try:
            return float(val)
        except ValueError:
            cleaned = re.sub(r"[^\d.-]", "", val)
            try:
                return float(cleaned)
            except ValueError:
                return 0.0

    def parse_date(self, date_str):
        if not date_str:
            return datetime.date.today()
        date_str = str(date_str).strip()
        # YYYY-MM-DD
        if "-" in date_str:
            parts = date_str.split("-")
            if len(parts) == 3:
                try:
                    return datetime.date(int(parts[0]), int(parts[1]), int(parts[2]))
                except ValueError:
                    pass
        # DD.MM.YYYY
        if "." in date_str:
            parts = date_str.split(".")
            if len(parts) == 3:
                try:
                    return datetime.date(int(parts[2]), int(parts[1]), int(parts[0]))
                except ValueError:
                    pass
        # MM/DD/YYYY
        if "/" in date_str:
            parts = date_str.split("/")
            if len(parts) == 3:
                try:
                    if len(parts[2]) == 4:
                        return datetime.date(int(parts[2]), int(parts[0]), int(parts[1]))
                    elif len(parts[0]) == 4:
                        return datetime.date(int(parts[0]), int(parts[1]), int(parts[2]))
                except ValueError:
                    pass
        return datetime.date.today()
