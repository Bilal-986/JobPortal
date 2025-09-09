"""
Django filters for job search and filtering.
"""

import django_filters
from django.db.models import Q
from .models import JobPosting


class JobPostingFilter(django_filters.FilterSet):
    """Filter for JobPosting model."""
    
    # Search filters
    q = django_filters.CharFilter(method='search_filter', label='Search')
    
    # Location filters
    location = django_filters.CharFilter(field_name='location__raw', lookup_expr='icontains')
    city = django_filters.CharFilter(field_name='location__city', lookup_expr='icontains')
    country = django_filters.CharFilter(field_name='location__country', lookup_expr='icontains')
    
    # Company filter
    company = django_filters.CharFilter(field_name='company__name', lookup_expr='icontains')
    
    # Source filter
    source = django_filters.CharFilter(field_name='source__name', lookup_expr='icontains')
    
    # Experience level filter
    experience_level = django_filters.ChoiceFilter(choices=JobPosting.EXPERIENCE_LEVEL_CHOICES)
    
    # Employment type filter
    employment_type = django_filters.ChoiceFilter(choices=JobPosting.EMPLOYMENT_TYPE_CHOICES)
    
    # Salary filters
    min_salary = django_filters.NumberFilter(field_name='salary_min', lookup_expr='gte')
    max_salary = django_filters.NumberFilter(field_name='salary_max', lookup_expr='lte')
    currency = django_filters.CharFilter(field_name='currency', lookup_expr='iexact')
    
    # Date filters
    date_from = django_filters.DateTimeFilter(field_name='posted_at', lookup_expr='gte')
    date_to = django_filters.DateTimeFilter(field_name='posted_at', lookup_expr='lte')
    
    # Skills filter
    skills = django_filters.CharFilter(method='skills_filter', label='Skills')
    
    # Remote filter
    is_remote = django_filters.BooleanFilter(field_name='location__is_remote')
    
    class Meta:
        model = JobPosting
        fields = {
            'title': ['icontains'],
            'is_active': ['exact'],
        }
    
    def search_filter(self, queryset, name, value):
        """Full-text search across title and description."""
        if value:
            # Simple search using Q objects for SQLite compatibility
            queryset = queryset.filter(
                Q(title__icontains=value) |
                Q(description__icontains=value) |
                Q(company__name__icontains=value) |
                Q(location__raw__icontains=value)
            )
        return queryset
    
    def skills_filter(self, queryset, name, value):
        """Filter by skills."""
        if value:
            skills = [skill.strip() for skill in value.split(',')]
            queryset = queryset.filter(job_skills__skill__name__in=skills).distinct()
        return queryset
    
    def filter_queryset(self, queryset):
        """Apply filters to queryset."""
        queryset = super().filter_queryset(queryset)
        
        # Ensure we only get active jobs by default
        if not self.data.get('is_active'):
            queryset = queryset.filter(is_active=True)
        
        return queryset.distinct() 