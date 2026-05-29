import datetime
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from core.models import Tenant, AuditLog
from ingestion.models import DataSource
from emissions.models import EmissionRecord
from emissions.calculator import Calculator

User = get_user_model()

class Command(BaseCommand):
    help = "Seeds database with realistic demo DataSource uploads and calculated EmissionRecords."

    def handle(self, *args, **options):
        # 1. Fetch demo tenant
        tenant = Tenant.objects.filter(name="Breathe ESG Demo Inc").first()
        if not tenant:
            tenant = Tenant.objects.create(
                name="Breathe ESG Demo Inc",
                industry="Technology",
                reporting_year=2026,
            )
            self.stdout.write(self.style.SUCCESS("Created missing Demo Tenant."))

        admin_user = User.objects.filter(tenant=tenant, role="ADMIN").first()
        if not admin_user:
            admin_user = User.objects.filter(is_superuser=True).first()

        # 2. Seed DataSources
        sources_data = [
            {
                "source_type": "SAP",
                "file_name": "sap_fuel_export_demo.csv",
                "file_hash": "2f42337b51e041300977464a90807b5791244cf53f19eb8bb08cfd7890b1e42f",
                "row_count": 2,
                "error_count": 0,
            },
            {
                "source_type": "UTILITY",
                "file_name": "utility_electricity_demo.csv",
                "file_hash": "6b36a7de771009e53aa8b0722cc7244fef8cfcb91ba81b089c890cc7d678c4ff",
                "row_count": 2,
                "error_count": 0,
            },
            {
                "source_type": "TRAVEL",
                "file_name": "travel_expenses_demo.csv",
                "file_hash": "a4dcf789bc44d7120a890d78311ab81cfcb9f015cb82e987c89cc7d1e89cc8ff",
                "row_count": 3,
                "error_count": 0,
            },
        ]

        created_sources = {}
        for s in sources_data:
            ds, created = DataSource.objects.get_or_create(
                tenant=tenant,
                file_hash=s["file_hash"],
                defaults={
                    "source_type": s["source_type"],
                    "file_name": s["file_name"],
                    "status": "COMPLETED",
                    "row_count": s["row_count"],
                    "error_count": s["error_count"],
                }
            )
            created_sources[s["source_type"]] = ds
            if created:
                self.stdout.write(self.style.SUCCESS(f"Seeded DataSource: {ds.file_name}"))

        # 3. Delete existing demo records to prevent duplicates
        EmissionRecord.objects.filter(data_source__in=created_sources.values()).delete()

        # 4. Seed records
        records_to_seed = [
            # SAP Scope 1 Fuel Consumption
            {
                "data_source": created_sources["SAP"],
                "ghg_scope": 1,
                "activity_type": "Diesel",
                "original_quantity": 5000.0,
                "original_unit": "litre",
                "quantity": 5000.0,
                "unit": "litre",
                "activity_date": datetime.date(2026, 1, 15),
                "facility_code": "UK-FAC-01",
                "raw_data": {"MBLNR": "50001029", "WERKS": "UK-FAC-01", "BWART": "201", "MENGE": "5000", "MEINS": "L", "MAKTX": "Diesel Generator Fuel"},
                "review_status": "PENDING",
            },
            {
                "data_source": created_sources["SAP"],
                "ghg_scope": 1,
                "activity_type": "Petrol",
                "original_quantity": 2500.0,
                "original_unit": "litre",
                "quantity": 2500.0,
                "unit": "litre",
                "activity_date": datetime.date(2026, 2, 20),
                "facility_code": "UK-FAC-01",
                "raw_data": {"MBLNR": "50001034", "WERKS": "UK-FAC-01", "BWART": "261", "MENGE": "2500", "MEINS": "L", "MAKTX": "Petrol Fleet Fuel"},
                "review_status": "PENDING",
            },
            # Utility Scope 2 Purchased Electricity
            {
                "data_source": created_sources["UTILITY"],
                "ghg_scope": 2,
                "activity_type": "UK Electricity",
                "original_quantity": 18000.0,
                "original_unit": "kWh",
                "quantity": 18000.0,
                "unit": "kWh",
                "activity_date": datetime.date(2026, 1, 1),
                "facility_code": "UK-FAC-01",
                "raw_data": {"Billing Start": "2026-01-01", "Billing End": "2026-01-31", "Usage": "18000", "Unit": "kWh", "Type": "Actual"},
                "review_status": "PENDING",
            },
            {
                "data_source": created_sources["UTILITY"],
                "ghg_scope": 2,
                "activity_type": "US Electricity",
                "original_quantity": 42.0,
                "original_unit": "MWh",
                "quantity": 42000.0,
                "unit": "kWh",
                "activity_date": datetime.date(2026, 1, 1),
                "facility_code": "US-FAC-02",
                "raw_data": {"Billing Start": "2026-01-01", "Billing End": "2026-01-31", "Usage": "42", "Unit": "MWh", "Type": "Estimated"},
                "review_status": "PENDING",
            },
            # Travel Scope 3 Business Travel
            {
                "data_source": created_sources["TRAVEL"],
                "ghg_scope": 3,
                "activity_type": "Economy",
                "original_quantity": 5585.0,
                "original_unit": "pkm",
                "quantity": 5585.0,
                "unit": "pkm",
                "activity_date": datetime.date(2026, 3, 5),
                "facility_code": "UK-FAC-01",
                "raw_data": {"Expense Type": "Airfare", "Description": "Flight LHR to JFK Round-Trip Economy", "Amount": "850.00"},
                "review_status": "PENDING",
            },
            {
                "data_source": created_sources["TRAVEL"],
                "ghg_scope": 3,
                "activity_type": "Hotel",
                "original_quantity": 6.0,
                "original_unit": "nights",
                "quantity": 6.0,
                "unit": "nights",
                "activity_date": datetime.date(2026, 3, 6),
                "facility_code": "US-FAC-02",
                "raw_data": {"Expense Type": "Hotel Stay", "Description": "6 nights NYC Business Meeting hotel stay", "Amount": "1200.00"},
                "review_status": "PENDING",
            },
            {
                "data_source": created_sources["TRAVEL"],
                "ghg_scope": 3,
                "activity_type": "Ground",
                "original_quantity": 45.0,
                "original_unit": "km",
                "quantity": 45.0,
                "unit": "km",
                "activity_date": datetime.date(2026, 3, 12),
                "facility_code": "UK-FAC-01",
                "raw_data": {"Expense Type": "Taxi", "Description": "Taxi ride LHR to London Office", "Amount": "65.00"},
                "review_status": "APPROVED",  # Let's approve this one to demo locked records
            },
        ]

        for r in records_to_seed:
            record = EmissionRecord(
                tenant=tenant,
                data_source=r["data_source"],
                ghg_scope=r["ghg_scope"],
                activity_type=r["activity_type"],
                original_quantity=r["original_quantity"],
                original_unit=r["original_unit"],
                quantity=r["quantity"],
                unit=r["unit"],
                activity_date=r["activity_date"],
                facility_code=r["facility_code"],
                raw_data=r["raw_data"],
                review_status=r["review_status"],
                is_locked=(r["review_status"] == "APPROVED"),
            )
            # Run calculator to populate emissions factor & co2e values
            Calculator.calculate(record)
            record.save()

            # Seed Audit Log
            AuditLog.objects.create(
                tenant=tenant,
                record=record,
                action="CREATE" if r["review_status"] == "PENDING" else "APPROVE",
                performed_by=admin_user,
                new_value="Demo seed record created.",
            )

        self.stdout.write(self.style.SUCCESS("Successfully seeded 7 realistic carbon EmissionRecords with audit logs!"))
