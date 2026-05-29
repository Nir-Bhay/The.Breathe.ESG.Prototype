from django.contrib import admin
from .models import DataSource

@admin.register(DataSource)
class DataSourceAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "tenant",
        "source_type",
        "file_name",
        "status",
        "row_count",
        "error_count",
        "created_at",
    )
    list_filter = ("source_type", "status", "tenant", "created_at")
    search_fields = ("file_name", "file_hash")
    readonly_fields = ("id", "file_hash", "created_at", "updated_at")
