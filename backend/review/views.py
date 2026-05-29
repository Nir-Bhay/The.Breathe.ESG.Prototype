from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response

from emissions.models import EmissionRecord
from emissions.serializers import EmissionRecordSerializer
from .serializers import ReviewActionSerializer
from .services import ReviewService
from core.permissions import IsAdminRole, IsViewerRole

class ReviewViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet to view pending emission records and perform approvals or rejections.
    Only tenant admins can execute the approval/rejection actions.
    """
    serializer_class = EmissionRecordSerializer
    permission_classes = [permissions.IsAuthenticated, IsViewerRole]

    def get_queryset(self):
        if self.request.user.is_superuser:
            return EmissionRecord.objects.filter(review_status="PENDING")
        if self.request.user.tenant:
            return EmissionRecord.objects.filter(
                tenant=self.request.user.tenant,
                review_status="PENDING"
            )
        return EmissionRecord.objects.none()

    @action(
        detail=True,
        methods=["POST"],
        permission_classes=[permissions.IsAuthenticated, IsAdminRole],
        url_path="action"
    )
    def perform_action(self, request, pk=None):
        """
        Executes an APPROVE or REJECT action on a pending record. Admins only.
        """
        record = self.get_object()
        serializer = ReviewActionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        action_type = serializer.validated_data["action"]
        reason = serializer.validated_data.get("reason", "")

        try:
            if action_type == "APPROVE":
                modified_record = ReviewService.approve_record(record, request.user)
            else:
                modified_record = ReviewService.reject_record(record, request.user, reason)
                
            response_serializer = EmissionRecordSerializer(modified_record)
            return Response(response_serializer.data, status=status.HTTP_200_OK)
            
        except Exception as e:
            return Response(
                {"error": str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )
