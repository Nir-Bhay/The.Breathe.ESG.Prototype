import uuid
from django.db import models
from django.contrib.auth.models import AbstractUser

class Tenant(models.Model):
    """
    Tenant represents the organization using the ESG reporting system.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=255, unique=True)
    industry = models.CharField(max_length=100, blank=True, default="")
    reporting_year = models.IntegerField(default=2026)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["name"]
        verbose_name = "Tenant"
        verbose_name_plural = "Tenants"

    def __str__(self):
        return self.name


class User(AbstractUser):
    """
    Custom user class extending standard Django User, binding user to a tenant
    and defining role-based access.
    """
    ROLE_CHOICES = [
        ("ADMIN", "Admin"),
        ("ANALYST", "Analyst"),
        ("VIEWER", "Viewer"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    tenant = models.ForeignKey(
        Tenant,
        on_delete=models.CASCADE,
        related_name="users",
        null=True,
        blank=True,
        help_text="Tenant that this user belongs to. Null for global superusers.",
    )
    role = models.CharField(
        max_length=20,
        choices=ROLE_CHOICES,
        default="VIEWER",
        help_text="Role dictating permissions and actions within the tenant.",
    )

    class Meta:
        ordering = ["username"]
        verbose_name = "User"
        verbose_name_plural = "Users"

    def __str__(self):
        tenant_name = self.tenant.name if self.tenant else "Global/Superuser"
        return f"{self.username} ({self.role} @ {tenant_name})"


class AuditLog(models.Model):
    """
    AuditLog tracks actions performed on emission records or critical system states.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    tenant = models.ForeignKey(
        Tenant,
        on_delete=models.CASCADE,
        related_name="audit_logs",
    )
    record = models.ForeignKey(
        "emissions.EmissionRecord",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="audit_logs",
    )
    action = models.CharField(max_length=50)  # e.g., 'CREATE', 'UPDATE', 'APPROVE', 'LOCK'
    field_changed = models.CharField(max_length=100, blank=True, null=True)
    old_value = models.TextField(blank=True, null=True)
    new_value = models.TextField(blank=True, null=True)
    performed_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="audit_actions",
    )
    ip_address = models.GenericIPAddressField(blank=True, null=True)
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-timestamp"]
        verbose_name = "Audit Log"
        verbose_name_plural = "Audit Logs"

    def __str__(self):
        user_str = self.performed_by.username if self.performed_by else "System"
        return f"{self.action} on {self.record_id} by {user_str} at {self.timestamp}"
