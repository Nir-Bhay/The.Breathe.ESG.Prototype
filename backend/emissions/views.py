from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import EmissionRecord, EmissionFactor
from .serializers import EmissionRecordSerializer, EmissionFactorSerializer
from .services import EmissionService
from core.permissions import IsAdminRole, IsAnalystRole, IsViewerRole

class EmissionFactorViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing Emission Factors. Read-only for tenant members.
    Full access only for global superusers.
    """
    queryset = EmissionFactor.objects.all()
    serializer_class = EmissionFactorSerializer

    def get_permissions(self):
        if self.action in ["list", "retrieve"]:
            return [permissions.IsAuthenticated()]
        return [permissions.IsAuthenticated(), permissions.IsAdminUser()]


class EmissionRecordViewSet(viewsets.ModelViewSet):
    """
    ViewSet for viewing and managing Emission Records. Scopes querying and CRUD
    to the user's current tenant. Handles audits and calculations via the service layer.
    """
    serializer_class = EmissionRecordSerializer
    permission_classes = [permissions.IsAuthenticated, IsViewerRole]

    def get_queryset(self):
        if self.request.user.is_superuser:
            return EmissionRecord.objects.all()
        if self.request.user.tenant:
            queryset = EmissionRecord.objects.filter(tenant=self.request.user.tenant)
            
            # Simple filters
            scope = self.request.query_params.get("scope")
            if scope:
                queryset = queryset.filter(ghg_scope=scope)
                
            status_param = self.request.query_params.get("status")
            if status_param:
                queryset = queryset.filter(review_status=status_param)
                
            activity = self.request.query_params.get("activity")
            if activity:
                queryset = queryset.filter(activity_type__iexact=activity)
                
            return queryset
        return EmissionRecord.objects.none()

    def get_permissions(self):
        if self.action in ["create", "destroy", "update", "partial_update", "lock", "unlock"]:
            return [permissions.IsAuthenticated(), IsAnalystRole()]
        return super().get_permissions()

    def perform_create(self, serializer):
        # Delegate creation and calculation to Service layer
        tenant = self.request.user.tenant
        if self.request.user.is_superuser and not tenant:
            from core.models import Tenant
            tenant = Tenant.objects.first()

        EmissionService.create_record(
            tenant=tenant,
            performed_by=self.request.user,
            validated_data=serializer.validated_data
        )

    def perform_update(self, serializer):
        # Delegate updates and recalculation to Service layer
        EmissionService.update_record(
            record=self.get_object(),
            performed_by=self.request.user,
            validated_data=serializer.validated_data
        )

    def perform_destroy(self, instance):
        # Delegate deletion to Service layer to ensure log audit
        EmissionService.delete_record(
            record=instance,
            performed_by=self.request.user
        )

    @action(detail=True, methods=["POST"], permission_classes=[permissions.IsAuthenticated, IsAdminRole])
    def lock(self, request, pk=None):
        """
        Locks the record from future edits. Admins only.
        """
        record = self.get_object()
        locked_record = EmissionService.lock_record(record, request.user)
        return Response(
            {"status": "Record locked successfully.", "is_locked": locked_record.is_locked},
            status=status.HTTP_200_OK
        )

    @action(detail=True, methods=["POST"], permission_classes=[permissions.IsAuthenticated, IsAdminRole])
    def unlock(self, request, pk=None):
        """
        Unlocks the record for editing. Admins only.
        """
        record = self.get_object()
        unlocked_record = EmissionService.unlock_record(record, request.user)
        return Response(
            {"status": "Record unlocked successfully.", "is_locked": unlocked_record.is_locked},
            status=status.HTTP_200_OK
        )
