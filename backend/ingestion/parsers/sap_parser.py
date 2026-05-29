import csv
import io
import re
import datetime
from .base import BaseParser

class SAPParser(BaseParser):
    """
    Parser for SAP ERP fuel/consumption exports.
    Handles German/English headers, semicolon/comma separators,
    German number formats, multiple date formats, and movement type filtering.
    """
    HEADER_MAP = {
        # German headers
        "mblnr": "material_document",
        "matnr": "material",
        "maktx": "material_description",
        "werks": "plant",
        "menge": "quantity",
        "meins": "unit",
        "bwart": "movement_type",
        "kostl": "cost_center",
        "lifnr": "vendor",
        "budat": "posting_date",
        "dmbtr": "amount",
        # English headers
        "material document": "material_document",
        "material": "material",
        "material description": "material_description",
        "description": "material_description",
        "plant": "plant",
        "quantity": "quantity",
        "base unit of measure": "unit",
        "unit": "unit",
        "movement type": "movement_type",
        "cost center": "cost_center",
        "vendor": "vendor",
        "posting date": "posting_date",
        "amount in lc": "amount",
        "amount": "amount",
    }

    ALLOWED_MOVEMENT_TYPES = {"201", "261", "241"}

    def parse(self):
        # Convert file_content to string if it is in bytes
        content_str = self.file_content
        if isinstance(content_str, bytes):
            content_str = content_str.decode("utf-8-sig")

        # Determine delimiter: semicolon or comma
        first_line = content_str.split("\n")[0] if content_str else ""
        delimiter = ";" if ";" in first_line else ","

        f = io.StringIO(content_str)
        reader = csv.reader(f, delimiter=delimiter)

        try:
            headers = next(reader)
        except StopIteration:
            return []

        # Standardize headers to lower case and strip spaces
        standardized_headers = []
        for h in headers:
            h_clean = h.strip().lower()
            mapped = self.HEADER_MAP.get(h_clean, h_clean)
            standardized_headers.append(mapped)

        parsed_rows = []

        for row_idx, row in enumerate(reader, start=2):
            if not row or all(not val.strip() for val in row):
                continue

            # Ensure row length matches header length
            if len(row) < len(standardized_headers):
                # Pad with empty strings
                row += [""] * (len(standardized_headers) - len(row))

            row_dict = dict(zip(standardized_headers, row))

            # Filter by movement type (BWART)
            mvt_type = str(row_dict.get("movement_type", "")).strip()
            if mvt_type not in self.ALLOWED_MOVEMENT_TYPES:
                # Skip non-consumption movement types
                continue

            # Process fields
            qty_raw = row_dict.get("quantity", "0")
            qty = self.parse_numeric(qty_raw)

            amount_raw = row_dict.get("amount", "0")
            amount = self.parse_numeric(amount_raw)

            date_raw = row_dict.get("posting_date", "")
            posting_date = self.parse_date(date_raw)

            material_desc = row_dict.get("material_description", "")
            fuel_type = self.map_material_to_fuel(material_desc)

            parsed_rows.append({
                "raw_data": row_dict,
                "material_document": row_dict.get("material_document", "").strip(),
                "material": row_dict.get("material", "").strip(),
                "material_description": material_desc.strip(),
                "fuel_type": fuel_type,
                "plant": row_dict.get("plant", "").strip(),
                "quantity": qty,
                "unit": row_dict.get("unit", "").strip(),
                "amount": amount,
                "posting_date": posting_date,
                "cost_center": row_dict.get("cost_center", "").strip(),
                "vendor": row_dict.get("vendor", "").strip(),
                "movement_type": mvt_type,
            })

        return parsed_rows

    def parse_numeric(self, val):
        if not val:
            return 0.0
        val = str(val).strip()
        if "," in val:
            if "." in val:
                if val.index(".") < val.index(","):
                    # German: 1.000,50 -> 1000.50
                    val = val.replace(".", "").replace(",", ".")
                else:
                    # English: 1,000.50 -> 1000.50
                    val = val.replace(",", "")
            else:
                # Comma only, e.g. 1000,50. If decimal, replace with dot.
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
            return None
        date_str = str(date_str).strip()
        # Format DD.MM.YYYY
        if "." in date_str:
            parts = date_str.split(".")
            if len(parts) == 3:
                try:
                    day, month, year = int(parts[0]), int(parts[1]), int(parts[2])
                    return datetime.date(year, month, day)
                except ValueError:
                    pass
        # Format YYYYMMDD
        if len(date_str) == 8 and date_str.isdigit():
            try:
                year = int(date_str[0:4])
                month = int(date_str[4:6])
                day = int(date_str[6:8])
                return datetime.date(year, month, day)
            except ValueError:
                pass
        # Format YYYY-MM-DD
        if "-" in date_str:
            parts = date_str.split("-")
            if len(parts) == 3:
                try:
                    year, month, day = int(parts[0]), int(parts[1]), int(parts[2])
                    return datetime.date(year, month, day)
                except ValueError:
                    pass
        return None

    def map_material_to_fuel(self, desc):
        if not desc:
            return "Unknown"
        desc_lower = desc.lower()
        if "diesel" in desc_lower or "heizöl" in desc_lower or "heizoel" in desc_lower:
            return "Diesel"
        if "benzin" in desc_lower or "petrol" in desc_lower or "super" in desc_lower:
            return "Petrol"
        if "gas" in desc_lower or "erdgas" in desc_lower or "natural gas" in desc_lower:
            return "Natural Gas"
        if "lpg" in desc_lower or "flüssiggas" in desc_lower:
            return "LPG"
        return "Unknown"
