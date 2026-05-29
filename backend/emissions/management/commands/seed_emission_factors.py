import datetime
from django.core.management.base import BaseCommand
from emissions.models import EmissionFactor

class Command(BaseCommand):
    help = "Seeds database with standardized Breathe ESG carbon emission factors (DEFRA 2025)."

    def handle(self, *args, **options):
        factors_to_seed = [
            # Scope 1 - Fuels (unit: litre or kWh)
            {
                "category": "Fuel",
                "activity_type": "Diesel",
                "unit": "litre",
                "factor_value": 2.51233,
                "source": "DEFRA 2025",
                "region": "Global",
            },
            {
                "category": "Fuel",
                "activity_type": "Petrol",
                "unit": "litre",
                "factor_value": 2.16802,
                "source": "DEFRA 2025",
                "region": "Global",
            },
            {
                "category": "Fuel",
                "activity_type": "Natural Gas",
                "unit": "kWh",
                "factor_value": 0.18296,
                "source": "DEFRA 2025",
                "region": "Global",
            },
            {
                "category": "Fuel",
                "activity_type": "LPG",
                "unit": "litre",
                "factor_value": 1.55537,
                "source": "DEFRA 2025",
                "region": "Global",
            },
            # Scope 2 - Electricity (unit: kWh)
            {
                "category": "Electricity",
                "activity_type": "UK Electricity",
                "unit": "kWh",
                "factor_value": 0.19553,
                "source": "DEFRA 2025",
                "region": "UK",
            },
            {
                "category": "Electricity",
                "activity_type": "US Electricity",
                "unit": "kWh",
                "factor_value": 0.37120,
                "source": "EPA 2025",
                "region": "US",
            },
            {
                "category": "Electricity",
                "activity_type": "India Electricity",
                "unit": "kWh",
                "factor_value": 0.70800,
                "source": "CEA 2025",
                "region": "India",
            },
            # Scope 3 - Flights (unit: pkm - person kilometer)
            {
                "category": "Travel",
                "activity_type": "Short-haul Economy flight",
                "unit": "pkm",
                "factor_value": 0.15353,
                "source": "DEFRA 2025",
                "region": "Global",
            },
            {
                "category": "Travel",
                "activity_type": "Long-haul Economy flight",
                "unit": "pkm",
                "factor_value": 0.19309,
                "source": "DEFRA 2025",
                "region": "Global",
            },
            {
                "category": "Travel",
                "activity_type": "Domestic flight",
                "unit": "pkm",
                "factor_value": 0.24587,
                "source": "DEFRA 2025",
                "region": "Global",
            },
            # Scope 3 - Hotel (unit: nights)
            {
                "category": "Hotel",
                "activity_type": "Hotel (UK)",
                "unit": "nights",
                "factor_value": 10.40000,
                "source": "DEFRA 2025",
                "region": "UK",
            },
            {
                "category": "Hotel",
                "activity_type": "Hotel (US)",
                "unit": "nights",
                "factor_value": 25.70000,
                "source": "EPA 2025",
                "region": "US",
            },
            # Scope 3 - Ground (unit: pkm or km)
            {
                "category": "Travel",
                "activity_type": "Taxi",
                "unit": "pkm",
                "factor_value": 0.14896,
                "source": "DEFRA 2025",
                "region": "Global",
            },
            {
                "category": "Travel",
                "activity_type": "Rental car",
                "unit": "km",
                "factor_value": 0.17140,
                "source": "DEFRA 2025",
                "region": "Global",
            },
        ]

        count = 0
        for f in factors_to_seed:
            obj, created = EmissionFactor.objects.update_or_create(
                activity_type=f["activity_type"],
                unit=f["unit"],
                source=f["source"],
                region=f["region"],
                defaults={
                    "category": f["category"],
                    "factor_value": f["factor_value"],
                    "valid_from": datetime.date(2025, 1, 1),
                }
            )
            if created:
                count += 1

        self.stdout.write(self.style.SUCCESS(f"Successfully seeded {count} new emission factors!"))
