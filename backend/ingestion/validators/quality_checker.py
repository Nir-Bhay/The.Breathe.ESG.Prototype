import datetime

class QualityChecker:
    """
    Validates data quality, returns flags and computes quality scores.
    Quality flags:
    - MISSING_REQUIRED: Quantity, unit, or dates are missing.
    - NEGATIVE_VALUE: Numeric fields are negative.
    - DATE_FUTURE: Activity date lies in the future.
    - UNKNOWN_UNIT: Unit is not recognized or converter has no mapping.
    - MISSING_DISTANCE: Travel flight is missing coordinates or IATA codes.
    - ESTIMATED_DATA: Data is flagged as estimated rather than actual.
    - CONVERSION_APPLIED: Original unit was converted to standard unit.
    - OUTLIER: Extremely high or low values (e.g., > 1,000,000 for standard rows).
    """

    @classmethod
    def check_record(cls, record_dict):
        """
        Runs quality rules over a standard dictionary representing an ingestion row.
        Returns (flags_dict, quality_score).
        """
        flags = {
            "MISSING_REQUIRED": False,
            "NEGATIVE_VALUE": False,
            "DATE_FUTURE": False,
            "UNKNOWN_UNIT": False,
            "MISSING_DISTANCE": False,
            "ESTIMATED_DATA": False,
            "CONVERSION_APPLIED": False,
            "OUTLIER": False,
        }

        # 1. Missing required fields
        qty = record_dict.get("quantity")
        unit = record_dict.get("unit")
        activity_date = record_dict.get("activity_date")

        if qty is None or not unit or not activity_date:
            flags["MISSING_REQUIRED"] = True

        # 2. Negative values
        if qty is not None and qty < 0:
            flags["NEGATIVE_VALUE"] = True
        
        amount = record_dict.get("amount", 0.0)
        if amount and amount < 0:
            flags["NEGATIVE_VALUE"] = True

        # 3. Future dates
        if isinstance(activity_date, datetime.date):
            if activity_date > datetime.date.today():
                flags["DATE_FUTURE"] = True
        elif isinstance(activity_date, datetime.datetime):
            if activity_date.date() > datetime.date.today():
                flags["DATE_FUTURE"] = True

        # 4. Unknown units
        standard_units = ["L", "LITRE", "KWH", "KM", "PKM", "NIGHTS", "LITRES", "KILOWATT-HOUR"]
        orig_unit = record_dict.get("original_unit", "")
        if orig_unit and orig_unit.upper() not in standard_units:
            # Check if standard unit is different
            if unit != orig_unit:
                flags["CONVERSION_APPLIED"] = True
            else:
                flags["UNKNOWN_UNIT"] = True

        # 5. Missing distance (Flight travel specifically)
        if record_dict.get("mapped_category") == "Airfare":
            dist = record_dict.get("distance_km", 0.0)
            if dist == 0.0 or record_dict.get("raw_data", {}).get("missing_distance") == "true":
                flags["MISSING_DISTANCE"] = True

        # 6. Estimated data
        if record_dict.get("is_estimated") is True:
            flags["ESTIMATED_DATA"] = True

        # 7. Outliers
        if qty is not None and qty > 10000000:
            flags["OUTLIER"] = True

        # Score calculation: starts at 100, deducts points per flag
        score = 100
        if flags["MISSING_REQUIRED"]:
            score -= 40
        if flags["NEGATIVE_VALUE"]:
            score -= 30
        if flags["DATE_FUTURE"]:
            score -= 20
        if flags["UNKNOWN_UNIT"]:
            score -= 15
        if flags["MISSING_DISTANCE"]:
            score -= 15
        if flags["ESTIMATED_DATA"]:
            score -= 10
        if flags["OUTLIER"]:
            score -= 10

        score = max(0, score)

        return flags, score
