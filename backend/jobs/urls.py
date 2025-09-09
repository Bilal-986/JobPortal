"""
URL configuration for jobs app.
"""

from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import JobPostingViewSet, HealthViewSet, SalaryAnalyticsViewSet

# Create router
router = DefaultRouter()
router.register(r'jobs', JobPostingViewSet, basename='job')
router.register(r'health', HealthViewSet, basename='health')
router.register(r'salary-analytics', SalaryAnalyticsViewSet, basename='salary-analytics')

urlpatterns = [
    path('', include(router.urls)),
] 