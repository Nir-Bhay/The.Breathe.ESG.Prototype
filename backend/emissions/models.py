import uuid
from django.db import models
from core.models import Tenant
from ingestion.models import DataSource

class EmissionFactor(models.Model):
    """
    EmissionFactor represents carbon conversion factors used in calculations.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    category = models.CharField(max_length=50)  # e.g., 'Fuel', 'Electricity', 'Travel'
    activity_type = models.CharField(max_length=100)  # e.g., 'Diesel', 'US Electricity'
    unit = models.CharField(max_length=50)  # e.g., 'litre', 'kWh', 'pkm'
    factor_value = models.FloatField(help_text="kg CO2e per unit.")
    source = models.CharField(max_length=255, help_text="e.g., DEFRA 2025, EPA 2024")
    valid_from = models.DateField(null=True, blank=True)
    region = models.CharField(max_length=100, default="Global")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["category", "activity_type"]
        unique_together = [("activity_type", "unit", "source", "region")]
        verbose_name = "Emission Factor"
        verbose_name_plural = "Emission Factors"

    def __str__(self):
        return f"{self.activity_type} ({self.unit}) = {self.factor_value} kg CO2e ({self.source})"


class EmissionRecord(models.Model):
    """
    EmissionRecord represents a single carbon emission transaction, either parsed
    from a datasource or entered manually.
    """
    REVIEW_STATUS_CHOICES = [
        ("PENDING", "Pending Approval"),
        ("APPROVED", "Approved"),
        ("REJECTED", "Rejected"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    tenant = models.ForeignKey(
        Tenant,
        on_delete=models.CASCADE,
        related_name="emission_records",
    )
    data_source = models.ForeignKey(
        DataSource,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="emission_records",
    )
    raw_data = models.JSONField(default=dict, blank=True)
    ghg_scope = models.IntegerField(help_text="GHG Scope: 1 (Direct), 2 (Indirect), or 3 (Other Indirect)")
    activity_type = models.CharField(max_length=100)  # e.g., 'Diesel', 'UK Electricity', 'Ground'
    quantity = models.FloatField(help_text="Normalized quantity used in the emission calculation.")
    unit = models.CharField(max_length=50, help_text="Normalized unit of measurement.")
    original_quantity = models.FloatField()
    original_unit = models.CharField(max_length=50)
    activity_date = models.DateField()
    facility_code = models.CharField(max_length=100, default="DEFAULT_FACILITY")
    emission_factor = models.FloatField(default=0.0, help_text="Factor applied (kg CO2e / unit)")
    co2e_kg = models.FloatField(default=0.0, help_text="Total calculated CO2e emissions in kilograms.")
    quality_flags = models.JSONField(default=dict, blank=True)
    quality_score = models.IntegerField(default=100)
    review_status = models.CharField(max_length=20, choices=REVIEW_STATUS_CHOICES, default="PENDING")
    is_locked = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-activity_date"]
        verbose_name = "Emission Record"
        verbose_name_plural = "Emission Records"

    def __str__(self):
        return f"Scope {self.ghg_scope} - {self.activity_type} - {self.co2e_kg:.2f} kg CO2e ({self.activity_date})"
