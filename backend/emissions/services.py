import logging
from django.db import transaction
from django.utils import timezone
from core.models import AuditLog
from .models import EmissionRecord
from .calculator import Calculator

logger = logging.getLogger(__name__)

class EmissionService:
    """
    EmissionService handles manual CRUD operations and state changes for EmissionRecords,
    ensuring calculations are re-run and actions are audited.
    """

    @classmethod
    @transaction.atomic
    def create_record(cls, tenant, performed_by, validated_data):
        """
        Creates a manual EmissionRecord, performs emission calculation,
        saves the record, and writes an AuditLog.
        """
        record = EmissionRecord(
            tenant=tenant,
            ghg_scope=validated_data.get("ghg_scope"),
            activity_type=validated_data.get("activity_type"),
            quantity=validated_data.get("quantity"),
            unit=validated_data.get("unit"),
            original_quantity=validated_data.get("original_quantity", validated_data.get("quantity")),
            original_unit=validated_data.get("original_unit", validated_data.get("unit")),
            activity_date=validated_data.get("activity_date"),
            facility_code=validated_data.get("facility_code", "DEFAULT_FACILITY"),
            quality_flags={"MANUAL_ENTRY": True},
            quality_score=100,
            review_status="PENDING",
            is_locked=False,
            raw_data={"manual_entry": True, "created_by": performed_by.username},
        )

        # Run carbon calculation
        Calculator.calculate(record)
        record.save()

        # Write audit log
        AuditLog.objects.create(
            tenant=tenant,
            record=record,
            action="CREATE",
            performed_by=performed_by,
            new_value=f"Manual record of {record.quantity} {record.unit} for {record.activity_type} on {record.activity_date}",
        )

        return record

    @classmethod
    @transaction.atomic
    def update_record(cls, record: EmissionRecord, performed_by, validated_data):
        """
        Updates an existing EmissionRecord, triggers re-calculation,
        writes AuditLogs for changed fields, and saves.
        """
        if record.is_locked:
            raise PermissionError("Cannot update a locked emission record.")

        changes = []
        for field, new_val in validated_data.items():
            old_val = getattr(record, field)
            if old_val != new_val:
                setattr(record, field, new_val)
                # Create individual audit log entries for important changes, or group them
                changes.append((field, str(old_val), str(new_val)))

        # Re-calculate
        Calculator.calculate(record)
        record.save()

        # Create audit logs
        for field, old, new in changes:
            AuditLog.objects.create(
                tenant=record.tenant,
                record=record,
                action="UPDATE",
                field_changed=field,
                old_value=old,
                new_value=new,
                performed_by=performed_by,
            )

        return record

    @classmethod
    @transaction.atomic
    def delete_record(cls, record: EmissionRecord, performed_by):
        """
        Deletes an emission record and logs the deletion.
        """
        if record.is_locked:
            raise PermissionError("Cannot delete a locked emission record.")

        tenant = record.tenant
        record_id = record.id
        details = f"Deleted record {record_id} of type {record.activity_type} ({record.co2e_kg} kg CO2e)"
        
        record.delete()

        AuditLog.objects.create(
            tenant=tenant,
            action="DELETE",
            performed_by=performed_by,
            old_value=details,
        )

    @classmethod
    @transaction.atomic
    def lock_record(cls, record: EmissionRecord, performed_by):
        """
        Locks the record, making it immutable.
        """
        if record.is_locked:
            return record

        record.is_locked = True
        record.save()

        AuditLog.objects.create(
            tenant=record.tenant,
            record=record,
            action="LOCK",
            performed_by=performed_by,
            new_value="Record locked.",
        )
        return record

    @classmethod
    @transaction.atomic
    def unlock_record(cls, record: EmissionRecord, performed_by):
        """
        Unlocks the record, enabling updates.
        """
        if not record.is_locked:
            return record

        record.is_locked = False
        record.save()

        AuditLog.objects.create(
            tenant=record.tenant,
            record=record,
            action="UNLOCK",
            performed_by=performed_by,
            new_value="Record unlocked.",
        )
        return record
