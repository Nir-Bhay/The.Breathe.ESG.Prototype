from rest_framework import viewsets, permissions
from django.contrib.auth import get_user_model
from .models import Tenant, AuditLog
from .serializers import TenantSerializer, UserSerializer, AuditLogSerializer
from .permissions import IsAdminRole, IsAnalystRole, IsViewerRole

User = get_user_model()

class TenantViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing Tenants. Tenant admins can retrieve and update
    their own Tenant. Global superusers can manage all.
    """
    queryset = Tenant.objects.all()
    serializer_class = TenantSerializer
    permission_classes = [permissions.IsAuthenticated, IsAdminRole]

    def get_queryset(self):
        if self.request.user.is_superuser:
            return Tenant.objects.all()
        if self.request.user.tenant:
            return Tenant.objects.filter(id=self.request.user.tenant.id)
        return Tenant.objects.none()


class UserViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing users. Scoped to the request user's tenant.
    Only admins can perform write operations.
    """
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated, IsViewerRole]

    def get_queryset(self):
        if self.request.user.is_superuser:
            return User.objects.all()
        if self.request.user.tenant:
            return User.objects.filter(tenant=self.request.user.tenant)
        return User.objects.none()

    def get_permissions(self):
        if self.action in ["create", "destroy", "update", "partial_update"]:
            return [permissions.IsAuthenticated(), IsAdminRole()]
        return super().get_permissions()

    def perform_create(self, serializer):
        if not self.request.user.is_superuser:
            serializer.save(tenant=self.request.user.tenant)
        else:
            serializer.save()


class AuditLogViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet for viewing system Audit Logs. Analysts and Admins can view logs
    scoped to their tenant.
    """
    serializer_class = AuditLogSerializer
    permission_classes = [permissions.IsAuthenticated, IsAnalystRole]

    def get_queryset(self):
        if self.request.user.is_superuser:
            return AuditLog.objects.all()
        if self.request.user.tenant:
            return AuditLog.objects.filter(tenant=self.request.user.tenant)
        return AuditLog.objects.none()
