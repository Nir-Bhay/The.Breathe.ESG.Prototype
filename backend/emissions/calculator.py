import logging
from django.apps import apps

logger = logging.getLogger(__name__)

class Calculator:
    """
    Calculator resolves the appropriate EmissionFactor for an EmissionRecord
    and computes the total CO2e (carbon dioxide equivalent) in kilograms.
    """

    @classmethod
    def calculate(cls, record):
        """
        Calculates and updates record.emission_factor and record.co2e_kg based on
        matching emission factors.
        """
        # Dynamically import model to avoid cycle
        EmissionFactor = apps.get_model("emissions", "EmissionFactor")

        # 1. Classify factors and match activity
        factor_name = record.activity_type
        factor_unit = record.unit
        factor_region = "Global"

        raw_data_str = str(record.raw_data).lower()
        facility_code = str(record.facility_code).upper()

        # Scope 1: Fuel Combustion
        if record.ghg_scope == 1:
            # e.g., 'Diesel', 'Petrol', 'Natural Gas', 'LPG'
            # Standard activity types map directly to EmissionFactor activity_type
            pass

        # Scope 2: Purchased Electricity
        elif record.ghg_scope == 2:
            # Standardize to regional factors
            if "US" in facility_code or "USA" in raw_data_str:
                factor_name = "US Electricity"
                factor_region = "US"
            elif "IN" in facility_code or "INDIA" in raw_data_str or "BOM" in raw_data_str:
                factor_name = "India Electricity"
                factor_region = "India"
            else:
                factor_name = "UK Electricity"
                factor_region = "UK"
            factor_unit = "kWh"

        # Scope 3: Travel, Hotels, Ground
        elif record.ghg_scope == 3:
            raw_desc = str(record.raw_data.get("description", "")).lower()
            
            # Ground Transportation
            if record.activity_type == "Ground":
                if "rental" in raw_desc or "car" in raw_desc:
                    factor_name = "Rental car"
                    factor_unit = "km"
                else:
                    factor_name = "Taxi"
                    factor_unit = "pkm"

            # Hotel stays
            elif record.activity_type == "Hotel":
                if "us" in raw_desc or "usa" in raw_desc or "US" in facility_code:
                    factor_name = "Hotel (US)"
                    factor_region = "US"
                else:
                    factor_name = "Hotel (UK)"
                    factor_region = "UK"
                factor_unit = "nights"

            # Airfare (Flights)
            else:
                # Flight distance classification
                distance = float(record.raw_data.get("distance_km", 0.0) or record.quantity)
                
                if distance < 800.0:
                    factor_name = "Domestic flight"
                elif distance < 3700.0:
                    factor_name = "Short-haul Economy flight"
                else:
                    factor_name = "Long-haul Economy flight"
                
                factor_unit = "pkm"

        # Look up factor in the database
        # Case-insensitive matches on activity_type and unit
        factor_obj = EmissionFactor.objects.filter(
            activity_type__iexact=factor_name,
            unit__iexact=factor_unit
        ).first()

        if not factor_obj:
            # Let's try matching just the activity type
            factor_obj = EmissionFactor.objects.filter(
                activity_type__iexact=factor_name
            ).first()

        if factor_obj:
            record.emission_factor = factor_obj.factor_value
            record.co2e_kg = record.quantity * factor_obj.factor_value
            # Log successful calculation
            logger.info(f"Successfully calculated emissions for {record.activity_type}: {record.co2e_kg} kg CO2e")
        else:
            # Fallback values if database seeding is not complete
            fallback_factors = {
                "diesel": 2.51233,
                "petrol": 2.16802,
                "natural gas": 0.18296,
                "lpg": 1.55537,
                "uk electricity": 0.19553,
                "us electricity": 0.37120,
                "india electricity": 0.70800,
                "short-haul economy flight": 0.15353,
                "long-haul economy flight": 0.19309,
                "domestic flight": 0.24587,
                "hotel (uk)": 10.4,
                "hotel (us)": 25.7,
                "taxi": 0.14896,
                "rental car": 0.17140,
            }
            
            val = fallback_factors.get(factor_name.lower(), 0.0)
            record.emission_factor = val
            record.co2e_kg = record.quantity * val
            logger.warning(f"Emission factor '{factor_name}' not found in database. Applied fallback factor: {val}")
