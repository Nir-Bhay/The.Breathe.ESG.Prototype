import datetime
from django.test import TestCase
from ingestion.normalizers.unit_converter import UnitConverter
from ingestion.normalizers.date_normalizer import DateNormalizer
from ingestion.validators.quality_checker import QualityChecker

class IngestionTestCase(TestCase):
    def test_unit_converter_volume(self):
        # 10 Gallons should convert to ~37.8541 Litres
        val, unit = UnitConverter.convert(10.0, "GAL", "LITRE")
        self.assertEqual(unit, "LITRE")
        self.assertAlmostEqual(val, 37.8541, places=4)

        # 10 Litres standard unit remains same
        val, unit = UnitConverter.convert(10.0, "L", "LITRE")
        self.assertEqual(unit, "LITRE")
        self.assertEqual(val, 10.0)

    def test_unit_converter_energy(self):
        # 5 MWh to kWh
        val, unit = UnitConverter.convert(5.0, "MWH", "KWH")
        self.assertEqual(unit, "KWH")
        self.assertEqual(val, 5000.0)

    def test_unit_converter_distance(self):
        # 10 Miles to km
        val, unit = UnitConverter.convert(10.0, "MILES", "KM")
        self.assertEqual(unit, "KM")
        self.assertAlmostEqual(val, 16.0934, places=4)

    def test_date_normalizer_proration(self):
        # Prorating 1200 units over 30 days starting Jan 16 to Feb 14
        start = datetime.date(2025, 1, 16)
        end = datetime.date(2025, 2, 14)
        total_value = 1200.0
        
        prorated = DateNormalizer.prorate_period(start, end, total_value)
        
        # Total days: Jan 16-31 (16 days) + Feb 1-14 (14 days) = 30 days
        # January value: 16 days * (1200 / 30) = 640.0
        # February value: 14 days * (1200 / 30) = 560.0
        self.assertEqual(len(prorated), 2)
        self.assertEqual(prorated[0]["month"], "2025-01")
        self.assertAlmostEqual(prorated[0]["value"], 640.0, places=2)
        self.assertEqual(prorated[0]["days"], 16)
        self.assertEqual(prorated[1]["month"], "2025-02")
        self.assertAlmostEqual(prorated[1]["value"], 560.0, places=2)
        self.assertEqual(prorated[1]["days"], 14)

    def test_quality_checker_flags(self):
        # Check basic valid row
        valid_row = {
            "quantity": 150.0,
            "unit": "KWH",
            "original_unit": "KWH",
            "activity_date": datetime.date.today(),
            "is_estimated": False
        }
        flags, score = QualityChecker.check_record(valid_row)
        self.assertEqual(score, 100)
        self.assertFalse(flags["MISSING_REQUIRED"])
        self.assertFalse(flags["NEGATIVE_VALUE"])

        # Check missing required fields
        missing_row = {
            "quantity": None,
            "unit": "",
            "activity_date": None
        }
        flags, score = QualityChecker.check_record(missing_row)
        self.assertTrue(flags["MISSING_REQUIRED"])
        self.assertEqual(score, 60) # 100 - 40 for missing required

        # Check negative quantity
        negative_row = {
            "quantity": -50.0,
            "unit": "LITRE",
            "original_unit": "LITRE",
            "activity_date": datetime.date.today()
        }
        flags, score = QualityChecker.check_record(negative_row)
        self.assertTrue(flags["NEGATIVE_VALUE"])
        self.assertEqual(score, 70) # 100 - 30 for negative value
