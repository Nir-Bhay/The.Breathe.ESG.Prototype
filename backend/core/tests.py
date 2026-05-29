from django.test import TestCase
from django.contrib.auth import get_user_model
from core.models import Tenant, AuditLog

User = get_user_model()

class CoreTestCase(TestCase):
    def setUp(self):
        # Create two test tenants
        self.tenant_a = Tenant.objects.create(name="Tenant Alpha", industry="Tech")
        self.tenant_b = Tenant.objects.create(name="Tenant Beta", industry="Finance")

        # Create tenant A users
        self.admin_a = User.objects.create_user(
            username="admin_a",
            email="admin@alpha.com",
            password="password123",
            tenant=self.tenant_a,
            role="ADMIN"
        )
        self.analyst_a = User.objects.create_user(
            username="analyst_a",
            email="analyst@alpha.com",
            password="password123",
            tenant=self.tenant_a,
            role="ANALYST"
        )

        # Create tenant B user
        self.admin_b = User.objects.create_user(
            username="admin_b",
            email="admin@beta.com",
            password="password123",
            tenant=self.tenant_b,
            role="ADMIN"
        )

    def test_tenant_creation_and_attributes(self):
        self.assertEqual(self.tenant_a.name, "Tenant Alpha")
        self.assertEqual(self.tenant_a.reporting_year, 2026)

    def test_user_roles_and_tenant_association(self):
        self.assertEqual(self.admin_a.role, "ADMIN")
        self.assertEqual(self.admin_a.tenant, self.tenant_a)
        self.assertEqual(self.admin_b.tenant, self.tenant_b)

    def test_audit_log_creation(self):
        log = AuditLog.objects.create(
            tenant=self.tenant_a,
            action="CREATE",
            performed_by=self.admin_a,
            ip_address="127.0.0.1"
        )
        self.assertEqual(log.tenant, self.tenant_a)
        self.assertEqual(log.performed_by, self.admin_a)
        self.assertEqual(log.action, "CREATE")
