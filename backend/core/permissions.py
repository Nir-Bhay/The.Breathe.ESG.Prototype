from rest_framework.permissions import BasePermission

class IsTenantMember(BasePermission):
    """
    Allows access only to users who are authenticated and belong to a tenant.
    """
    def has_permission(self, request, view):
        if not (request.user and request.user.is_authenticated):
            return False
        if request.user.is_superuser:
            return True
        return request.user.tenant is not None

    def has_object_permission(self, request, view, obj):
        if request.user.is_superuser:
            return True
        return obj.tenant == request.user.tenant


class IsAdminRole(BasePermission):
    """
    Allows access only to tenant ADMIN users or global superusers.
    """
    def has_permission(self, request, view):
        if not (request.user and request.user.is_authenticated):
            return False
        if request.user.is_superuser:
            return True
        return request.user.role == "ADMIN" and request.user.tenant is not None

    def has_object_permission(self, request, view, obj):
        if request.user.is_superuser:
            return True
        return obj.tenant == request.user.tenant and request.user.role == "ADMIN"


class IsAnalystRole(BasePermission):
    """
    Allows access to tenant ANALYST and ADMIN users.
    """
    def has_permission(self, request, view):
        if not (request.user and request.user.is_authenticated):
            return False
        if request.user.is_superuser:
            return True
        return request.user.role in ["ADMIN", "ANALYST"] and request.user.tenant is not None

    def has_object_permission(self, request, view, obj):
        if request.user.is_superuser:
            return True
        return obj.tenant == request.user.tenant and request.user.role in ["ADMIN", "ANALYST"]


class IsViewerRole(BasePermission):
    """
    Allows access to all authenticated tenant users (ADMIN, ANALYST, VIEWER).
    """
    def has_permission(self, request, view):
        if not (request.user and request.user.is_authenticated):
            return False
        if request.user.is_superuser:
            return True
        return request.user.role in ["ADMIN", "ANALYST", "VIEWER"] and request.user.tenant is not None

    def has_object_permission(self, request, view, obj):
        if request.user.is_superuser:
            return True
        return obj.tenant == request.user.tenant and request.user.role in ["ADMIN", "ANALYST", "VIEWER"]
