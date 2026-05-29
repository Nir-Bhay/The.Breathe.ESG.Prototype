import uuid
from django.db import models
from core.models import Tenant

class DataSource(models.Model):
    """
    DataSource represents a raw data file uploaded to the system for ingestion.
    """
    SOURCE_TYPE_CHOICES = [
        ("SAP", "SAP ERP Export"),
        ("UTILITY", "Utility Billing Export"),
        ("TRAVEL", "Concur Travel Expense Export"),
    ]

    STATUS_CHOICES = [
        ("PENDING", "Pending"),
        ("PROCESSING", "Processing"),
        ("COMPLETED", "Completed"),
        ("FAILED", "Failed"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    tenant = models.ForeignKey(
        Tenant,
        on_delete=models.CASCADE,
        related_name="data_sources",
    )
    source_type = models.CharField(max_length=20, choices=SOURCE_TYPE_CHOICES)
    file_name = models.CharField(max_length=255)
    file_hash = models.CharField(max_length=64, help_text="SHA-256 hash of the uploaded file.")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="PENDING")
    row_count = models.IntegerField(default=0)
    error_count = models.IntegerField(default=0)
    error_message = models.TextField(blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        unique_together = [("tenant", "file_hash")]
        verbose_name = "Data Source"
        verbose_name_plural = "Data Sources"

    def __str__(self):
        return f"{self.source_type} - {self.file_name} ({self.status})"
