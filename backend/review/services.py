import logging
from django.db import transaction
from core.models import AuditLog
from emissions.models import EmissionRecord

logger = logging.getLogger(__name__)

class ReviewService:
    """
    ReviewService implements the business logic for approving or rejecting EmissionRecords,
    ensuring status updates, record locking, and audit log generation.
    """

    @classmethod
    @transaction.atomic
    def approve_record(cls, record: EmissionRecord, approved_by):
        """
        Approves an emission record, locks it, and logs the action.
        Only admins should perform this action.
        """
        if record.review_status == "APPROVED":
            return record

        record.review_status = "APPROVED"
        record.is_locked = True
        record.save()

        # Write audit log
        AuditLog.objects.create(
            tenant=record.tenant,
            record=record,
            action="APPROVE",
            performed_by=approved_by,
            new_value="Record approved and locked."
        )

        logger.info(f"Record {record.id} approved by {approved_by.username}.")
        return record

    @classmethod
    @transaction.atomic
    def reject_record(cls, record: EmissionRecord, rejected_by, reason: str = ""):
        """
        Rejects an emission record, leaves it unlocked for editing, and logs the action with reason.
        Only admins should perform this action.
        """
        record.review_status = "REJECTED"
        record.is_locked = False
        record.save()

        # Write audit log
        AuditLog.objects.create(
            tenant=record.tenant,
            record=record,
            action="REJECT",
            performed_by=rejected_by,
            new_value=f"Record rejected. Reason: {reason or 'No reason provided'}"
        )

        logger.info(f"Record {record.id} rejected by {rejected_by.username}. Reason: {reason}")
        return record
