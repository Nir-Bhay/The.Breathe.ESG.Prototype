class UnitConverter:
    """
    Normalizes units to standard formats for emission calculations.
    Standardized Units:
    - Fuel: Litres (L)
    - Gas / Electricity: Kilowatt-hours (kWh)
    - Travel Distance: Kilometers (km) or Person-kilometers (pkm)
    - Hotel: Nights
    """
    CONVERSIONS = {
        # Volume
        ("US_GALLON", "LITRE"): 3.78541,
        ("GAL", "LITRE"): 3.78541,
        ("GALLON", "LITRE"): 3.78541,
        ("GALLONS", "LITRE"): 3.78541,
        ("UK_GALLON", "LITRE"): 4.54609,
        ("L", "LITRE"): 1.0,
        ("LTR", "LITRE"): 1.0,
        ("LITRES", "LITRE"): 1.0,
        ("LITRE", "LITRE"): 1.0,
        # Energy
        ("MWH", "KWH"): 1000.0,
        ("MEGAWATT_HOUR", "KWH"): 1000.0,
        ("KWH", "KWH"): 1.0,
        ("KILOWATT_HOUR", "KWH"): 1.0,
        ("THERM", "KWH"): 29.3001,
        ("THERMS", "KWH"): 29.3001,
        # Distance
        ("MILE", "KM"): 1.60934,
        ("MILES", "KM"): 1.60934,
        ("MI", "KM"): 1.60934,
        ("KM", "KM"): 1.0,
        ("KILOMETER", "KM"): 1.0,
        ("KILOMETERS", "KM"): 1.0,
        ("PKM", "PKM"): 1.0,
        # Lodging
        ("NIGHT", "NIGHTS"): 1.0,
        ("NIGHTS", "NIGHTS"): 1.0,
    }

    @classmethod
    def convert(cls, value, from_unit, to_unit):
        """
        Converts a numeric value from one unit to another.
        """
        if not from_unit or not to_unit:
            return value, from_unit

        from_key = str(from_unit).strip().upper().replace(" ", "_").replace("-", "_")
        to_key = str(to_unit).strip().upper().replace(" ", "_").replace("-", "_")

        if from_key == to_key:
            return value, to_unit

        factor = cls.CONVERSIONS.get((from_key, to_key))
        if factor is not None:
            return value * factor, to_unit

        # Try reverse lookup
        factor_rev = cls.CONVERSIONS.get((to_key, from_key))
        if factor_rev is not None:
            return value / factor_rev, to_unit

        # No conversion found
        return value, from_unit
