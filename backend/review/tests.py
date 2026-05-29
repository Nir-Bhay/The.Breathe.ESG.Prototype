from django.test import TestCase
from django.contrib.auth import get_user_model
from core.models import Tenant, AuditLog
from emissions.models import EmissionRecord
from review.services import ReviewService

User = get_user_model()

class ReviewTestCase(TestCase):
    def setUp(self):
        # Create test tenant
        self.tenant = Tenant.objects.create(
            name="Test Review Inc",
            industry="Services"
        )
        
        # Create different role-based users
        self.admin = User.objects.create_user(
            username="admin_test",
            email="admin@review.com",
            password="password123",
            tenant=self.tenant,
            role="ADMIN"
        )
        
        self.analyst = User.objects.create_user(
            username="analyst_test",
            email="analyst@review.com",
            password="password123",
            tenant=self.tenant,
            role="ANALYST"
        )

        # Create a pending emission record
        self.record = EmissionRecord.objects.create(
            tenant=self.tenant,
            ghg_scope=1,
            activity_type="Diesel",
            quantity=200.0,
            unit="litre",
            original_quantity=200.0,
            original_unit="litre",
            activity_date="2026-05-15",
            review_status="PENDING",
            is_locked=False
        )

    def test_approve_record_service(self):
        # Admin approves the record via service layer
        modified_record = ReviewService.approve_record(self.record, self.admin)
        
        self.assertEqual(modified_record.review_status, "APPROVED")
        self.assertTrue(modified_record.is_locked)
        
        # Check audit log was created
        log = AuditLog.objects.filter(
            tenant=self.tenant,
            action="APPROVE",
            performed_by=self.admin
        ).first()
        self.assertIsNotNone(log)
        self.assertEqual(log.action, "APPROVE")

    def test_reject_record_service(self):
        # Admin rejects the record via service layer
        modified_record = ReviewService.reject_record(self.record, self.admin, "Incomplete documentation")
        
        self.assertEqual(modified_record.review_status, "REJECTED")
        self.assertFalse(modified_record.is_locked)
        
        # Check audit log was created with rejection reason
        log = AuditLog.objects.filter(
            tenant=self.tenant,
            action="REJECT",
            performed_by=self.admin
        ).first()
        self.assertIsNotNone(log)
        self.assertIn("Incomplete documentation", log.new_value)
