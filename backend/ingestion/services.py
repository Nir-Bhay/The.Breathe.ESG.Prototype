import logging
from django.db import transaction
from django.apps import apps
from django.utils import timezone

from .models import DataSource
from .parsers import SAPParser, UtilityParser, TravelParser
from .validators import QualityChecker
from .normalizers import UnitConverter

logger = logging.getLogger(__name__)

class IngestionService:
    """
    IngestionService orchestrates the parsing, validation, and emission calculation
    for uploaded data sources.
    """

    @classmethod
    def ingest(cls, data_source: DataSource, file_content: str):
        """
        Processes a file, runs validators, normalizes units, calculates carbon emissions,
        and saves records.
        """
        # Dynamically import models and calculator inside method to avoid cycles
        EmissionRecord = apps.get_model("emissions", "EmissionRecord")
        from emissions.calculator import Calculator


        data_source.status = "PROCESSING"
        data_source.save()

        # 1. Select the parser based on type
        if data_source.source_type == "SAP":
            parser = SAPParser(file_content)
        elif data_source.source_type == "UTILITY":
            parser = UtilityParser(file_content)
        elif data_source.source_type == "TRAVEL":
            parser = TravelParser(file_content)
        else:
            data_source.status = "FAILED"
            data_source.error_message = f"Unsupported source type: {data_source.source_type}"
            data_source.save()
            return

        try:
            parsed_rows = parser.parse()
        except Exception as e:
            logger.exception("Failed to parse file")
            data_source.status = "FAILED"
            data_source.error_message = f"Parser Error: {str(e)}"
            data_source.save()
            return

        row_count = 0
        error_count = 0

        # Run within an atomic database transaction
        with transaction.atomic():
            # Delete any previous records imported from this source (idempotency)
            EmissionRecord.objects.filter(data_source=data_source).delete()

            for row in parsed_rows:
                try:
                    row_count += 1

                    # 2. Extract scope and activity parameters for calculation
                    activity_type = ""
                    ghg_scope = 1
                    activity_date = None

                    if data_source.source_type == "SAP":
                        activity_type = row.get("fuel_type", "Unknown")
                        ghg_scope = 1  # Scope 1: Stationary or Mobile Combustion
                        activity_date = row.get("posting_date")

                    elif data_source.source_type == "UTILITY":
                        activity_type = "Electricity"
                        ghg_scope = 2  # Scope 2: Purchased Electricity
                        activity_date = row.get("start_date")  # use start date as anchor

                    elif data_source.source_type == "TRAVEL":
                        mapped_cat = row.get("mapped_category")
                        activity_type = row.get("cabin_class", "Economy") if mapped_cat == "Airfare" else mapped_cat
                        ghg_scope = 3  # Scope 3: Business Travel
                        activity_date = row.get("activity_date")

                    # 3. Create initial standard record dictionary for validation
                    record_dict = {
                        "mapped_category": row.get("mapped_category", activity_type),
                        "quantity": row.get("quantity", 0.0),
                        "unit": row.get("unit", ""),
                        "original_unit": row.get("original_unit", ""),
                        "activity_date": activity_date,
                        "amount": row.get("amount", 0.0),
                        "is_estimated": row.get("is_estimated", False),
                        "distance_km": row.get("distance_km", 0.0),
                    }

                    # 4. Check data quality
                    flags, score = QualityChecker.check_record(record_dict)

                    if flags.get("MISSING_REQUIRED") or flags.get("NEGATIVE_VALUE"):
                        error_count += 1
                        # We still save the record with errors but keep score low, or we skip.
                        # Standard production rule: Save it with flags for review!

                    # 5. Build the Emission Record instance
                    record = EmissionRecord(
                        tenant=data_source.tenant,
                        data_source=data_source,
                        raw_data=row.get("raw_data", {}),
                        ghg_scope=ghg_scope,
                        activity_type=activity_type,
                        quantity=row.get("quantity", 0.0),
                        unit=row.get("unit", ""),
                        original_quantity=row.get("original_quantity", 0.0),
                        original_unit=row.get("original_unit", ""),
                        activity_date=activity_date or timezone.now().date(),
                        facility_code=row.get("facility_code", "DEFAULT_FACILITY"),
                        quality_flags=flags,
                        quality_score=score,
                        review_status="PENDING",
                        is_locked=False,
                    )

                    # 6. Run emission calculation (Calculator service)
                    Calculator.calculate(record)

                    # 7. Save record
                    record.save()

                except Exception as row_error:
                    logger.warning(f"Row {row_count} failed ingestion: {str(row_error)}")
                    error_count += 1
                    continue

        data_source.row_count = row_count
        data_source.error_count = error_count
        data_source.status = "COMPLETED" if error_count < row_count else "FAILED"
        if error_count > 0:
            data_source.error_message = f"Completed with {error_count} row errors."
        data_source.save()
