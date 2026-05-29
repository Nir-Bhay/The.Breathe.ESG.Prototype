from django.test import TestCase
from django.contrib.auth import get_user_model
from core.models import Tenant
from emissions.models import EmissionFactor, EmissionRecord
from emissions.calculator import Calculator

User = get_user_model()

class EmissionsTestCase(TestCase):
    def setUp(self):
        # Create a test tenant
        self.tenant = Tenant.objects.create(
            name="Test Carbon Inc",
            industry="Technology",
            reporting_year=2026
        )
        
        # Seed test emission factors
        self.ef_diesel = EmissionFactor.objects.create(
            category="Fuel",
            activity_type="Diesel",
            unit="litre",
            factor_value=2.51233,
            source="DEFRA 2025",
            region="Global"
        )
        self.ef_elec_uk = EmissionFactor.objects.create(
            category="Electricity",
            activity_type="UK Electricity",
            unit="kWh",
            factor_value=0.19553,
            source="DEFRA 2025",
            region="UK"
        )

    def test_calculator_diesel_match(self):
        record = EmissionRecord(
            tenant=self.tenant,
            ghg_scope=1,
            activity_type="Diesel",
            quantity=100.0,
            unit="litre",
            original_quantity=100.0,
            original_unit="litre",
            activity_date="2026-05-01"
        )
        
        Calculator.calculate(record)
        self.assertEqual(record.emission_factor, 2.51233)
        self.assertAlmostEqual(record.co2e_kg, 251.233, places=3)

    def test_calculator_scope2_fallback_region(self):
        # Facility code has 'UK' in it or defaults
        record = EmissionRecord(
            tenant=self.tenant,
            ghg_scope=2,
            activity_type="Electricity",
            quantity=500.0,
            unit="kWh",
            original_quantity=500.0,
            original_unit="kWh",
            activity_date="2026-05-01",
            facility_code="UK_FACILITY"
        )
        
        Calculator.calculate(record)
        self.assertEqual(record.emission_factor, 0.19553)
        self.assertAlmostEqual(record.co2e_kg, 97.765, places=3)
