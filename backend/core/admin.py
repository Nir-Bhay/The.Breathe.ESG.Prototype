from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import Tenant, User, AuditLog

@admin.register(Tenant)
class TenantAdmin(admin.ModelAdmin):
    list_display = ("id", "name", "industry", "reporting_year", "created_at")
    search_fields = ("name", "industry")
    list_filter = ("industry", "reporting_year")


@admin.register(User)
class CustomUserAdmin(UserAdmin):
    list_display = ("id", "username", "email", "tenant", "role", "is_staff", "is_superuser")
    search_fields = ("username", "email")
    list_filter = ("role", "is_staff", "is_superuser", "tenant")
    fieldsets = UserAdmin.fieldsets + (
        ("Breathe ESG Fields", {"fields": ("tenant", "role")}),
    )
    add_fieldsets = UserAdmin.add_fieldsets + (
        ("Breathe ESG Fields", {"fields": ("tenant", "role")}),
    )


@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
    list_display = ("id", "tenant", "record", "action", "performed_by", "timestamp")
    search_fields = ("action", "field_changed", "old_value", "new_value")
    list_filter = ("tenant", "action", "timestamp")
    readonly_fields = ("id", "timestamp")
