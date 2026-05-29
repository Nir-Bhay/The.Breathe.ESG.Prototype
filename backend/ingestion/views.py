from rest_framework import viewsets, permissions, status
from rest_framework.response import Response
from .models import DataSource
from .serializers import DataSourceSerializer
from core.permissions import IsAnalystRole, IsViewerRole

class DataSourceViewSet(viewsets.ModelViewSet):
    """
    ViewSet for uploading and managing uploaded DataSources.
    """
    serializer_class = DataSourceSerializer
    permission_classes = [permissions.IsAuthenticated, IsViewerRole]

    def get_queryset(self):
        if self.request.user.is_superuser:
            return DataSource.objects.all()
        if self.request.user.tenant:
            return DataSource.objects.filter(tenant=self.request.user.tenant)
        return DataSource.objects.none()

    def get_permissions(self):
        if self.action in ["create", "destroy", "update", "partial_update"]:
            return [permissions.IsAuthenticated(), IsAnalystRole()]
        return super().get_permissions()

    def perform_create(self, serializer):
        if not self.request.user.is_superuser:
            serializer.save(tenant=self.request.user.tenant)
        else:
            # For superusers, they must pass tenant in request or default to their own if any
            tenant = self.request.user.tenant
            if not tenant:
                # Get the first tenant
                from core.models import Tenant
                tenant = Tenant.objects.first()
            serializer.save(tenant=tenant)
