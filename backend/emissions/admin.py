from django.contrib import admin
from .models import EmissionRecord, EmissionFactor

@admin.register(EmissionFactor)
class EmissionFactorAdmin(admin.ModelAdmin):
    list_display = ("id", "category", "activity_type", "unit", "factor_value", "source", "region")
    list_filter = ("category", "source", "region")
    search_fields = ("activity_type", "source")


@admin.register(EmissionRecord)
class EmissionRecordAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "tenant",
        "ghg_scope",
        "activity_type",
        "quantity",
        "unit",
        "co2e_kg",
        "review_status",
        "is_locked",
        "activity_date",
    )
    list_filter = ("tenant", "ghg_scope", "review_status", "is_locked", "activity_date")
    search_fields = ("activity_type", "facility_code")
    readonly_fields = ("id", "emission_factor", "co2e_kg", "created_at", "updated_at")
