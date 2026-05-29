from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ReviewViewSet

router = DefaultRouter()
router.register("pending", ReviewViewSet, basename="review-pending")

urlpatterns = [
    path("", include(router.urls)),
]
