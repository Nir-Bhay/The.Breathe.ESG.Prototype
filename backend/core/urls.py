from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import TenantViewSet, UserViewSet, AuditLogViewSet

router = DefaultRouter()
router.register("tenants", TenantViewSet, basename="tenant")
router.register("users", UserViewSet, basename="user")
router.register("audit-logs", AuditLogViewSet, basename="audit-log")

urlpatterns = [
    path("", include(router.urls)),
]
