import csv
import io
import re
import datetime
from .base import BaseParser

class UtilityParser(BaseParser):
    """
    Parser for utility bills (electricity, water, gas exports).
    Handles metadata rows above headers, non-calendar billing periods,
    estimated vs actual read detection, and kWh/MWh normalization.
    """
    HEADER_MAP = {
        "billing period start": "start_date",
        "billing_period_start": "start_date",
        "start date": "start_date",
        "start_date": "start_date",
        "billing period end": "end_date",
        "billing_period_end": "end_date",
        "end date": "end_date",
        "end_date": "end_date",
        "usage": "usage",
        "quantity": "usage",
        "consumption": "usage",
        "unit": "unit",
        "uom": "unit",
        "type": "read_type",
        "read type": "read_type",
        "read_type": "read_type",
        "estimated": "estimated",
        "facility code": "facility_code",
        "facility_code": "facility_code",
        "facility": "facility_code",
    }

    def parse(self):
        content_str = self.file_content
        if isinstance(content_str, bytes):
            content_str = content_str.decode("utf-8-sig")

        lines = [line.strip() for line in content_str.splitlines() if line.strip()]
        
        # Step 1: Detect and skip metadata rows above the main header
        header_idx = -1
        for idx, line in enumerate(lines):
            line_lower = line.lower()
            # Look for indicators of the table header
            if ("start" in line_lower or "billing" in line_lower) and ("usage" in line_lower or "consumption" in line_lower or "quantity" in line_lower):
                header_idx = idx
                break
        
        if header_idx == -1:
            # Fallback: find first row that looks like a CSV row with multiple columns
            for idx, line in enumerate(lines):
                if len(line.split(",")) > 2 or len(line.split(";")) > 2:
                    header_idx = idx
                    break

        if header_idx == -1 or header_idx >= len(lines):
            return []

        # Determine delimiter
        header_line = lines[header_idx]
        delimiter = ";" if ";" in header_line else ","

        # Re-parse from the header index onwards
        csv_data = "\n".join(lines[header_idx:])
        f = io.StringIO(csv_data)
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

            # Parse start and end dates
            start_date = self.parse_date(row_dict.get("start_date", ""))
            end_date = self.parse_date(row_dict.get("end_date", ""))

            # Skip or handle rows without basic dates
            if not start_date or not end_date:
                continue

            # Parse consumption usage
            usage_raw = row_dict.get("usage", "0")
            usage_val = self.parse_numeric(usage_raw)
            original_unit = row_dict.get("unit", "").strip()

            # Normalization logic: kWh / MWh
            normalized_usage = usage_val
            normalized_unit = original_unit

            unit_upper = original_unit.upper()
            if unit_upper in ["MWH", "MEGAWATT HOUR", "MEGAWATT-HOUR"]:
                normalized_usage = usage_val * 1000.0
                normalized_unit = "kWh"
            elif unit_upper in ["KWH", "KILOWATT HOUR", "KILOWATT-HOUR"]:
                normalized_unit = "kWh"

            # Estimated vs actual read detection
            read_type = row_dict.get("read_type", "").lower()
            is_estimated = False
            if "est" in read_type or "schätz" in read_type or row_dict.get("estimated", "").lower() in ["true", "1", "yes"]:
                is_estimated = True

            parsed_rows.append({
                "raw_data": row_dict,
                "start_date": start_date,
                "end_date": end_date,
                "original_quantity": usage_val,
                "original_unit": original_unit,
                "quantity": normalized_usage,
                "unit": normalized_unit,
                "is_estimated": is_estimated,
                "facility_code": row_dict.get("facility_code", "").strip() or "DEFAULT_FACILITY",
            })

        return parsed_rows

    def parse_numeric(self, val):
        if not val:
            return 0.0
        val = str(val).strip()
        if "," in val:
            if "." in val:
                if val.index(".") < val.index(","):
                    val = val.replace(".", "").replace(",", ".")
                else:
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
            return None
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
                    # Let's see if 4 digits is first or last
                    if len(parts[2]) == 4:
                        return datetime.date(int(parts[2]), int(parts[0]), int(parts[1]))
                    elif len(parts[0]) == 4:
                        return datetime.date(int(parts[0]), int(parts[1]), int(parts[2]))
                except ValueError:
                    pass
        return None
