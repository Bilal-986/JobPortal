"""
Views for the job market dashboard API.
"""

from django.db.models import Avg, Min, Max, Count, Q, F
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter
from .models import JobPosting, Company, Location, Skill, SourceSite, DailyJobStat
from .serializers import (
    JobPostingListSerializer, JobPostingDetailSerializer,
    FiltersSerializer, DailyStatsSerializer, HealthSerializer
)
from .filters import JobPostingFilter
from .serializers import StatsResponseSerializer
from django.utils import timezone
from datetime import timedelta
import json


class JobPostingViewSet(viewsets.ReadOnlyModelViewSet):
    """ViewSet for job postings."""
    
    queryset = JobPosting.objects.select_related('company', 'location', 'source').prefetch_related('job_skills__skill')
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_class = JobPostingFilter
    search_fields = ['title', 'description', 'company__name']
    ordering_fields = ['posted_at', 'title', 'company__name', 'salary_min', 'salary_max']
    ordering = ['-posted_at']
    
    def get_serializer_class(self):
        if self.action == 'retrieve':
            return JobPostingDetailSerializer
        return JobPostingListSerializer
    
    @action(detail=False, methods=['get'])
    def filters(self, request):
        """Get available filters for the frontend."""
        companies = Company.objects.values_list('name', flat=True).distinct()
        locations = Location.objects.values_list('raw', flat=True).distinct()
        sources = SourceSite.objects.filter(is_active=True).values_list('name', flat=True)
        
        data = {
            'companies': list(companies),
            'locations': list(locations),
            'sources': list(sources),
        }
        
        serializer = FiltersSerializer(data)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def stats(self, request):
        """Get job statistics."""
        days = int(request.query_params.get('days', 30))
        
        # Get daily stats for the last N days
        daily_stats = DailyJobStat.objects.filter(
            date__gte=timezone.now().date() - timedelta(days=days)
        ).order_by('date')
        
        # Calculate summary
        total_jobs = JobPosting.objects.filter(is_active=True).count()
        total_companies = JobPosting.objects.filter(is_active=True).values('company').distinct().count()
        
        # Calculate today's jobs (jobs from the most recent day in our data)
        latest_job = JobPosting.objects.filter(is_active=True).order_by('-posted_at').first()
        if latest_job:
            latest_date = latest_job.posted_at.date()
            today_jobs = JobPosting.objects.filter(
                posted_at__date=latest_date,
                is_active=True
            ).count()
        else:
            today_jobs = 0
            
        # Calculate week jobs (jobs from the last 7 days in our data)
        if latest_job:
            week_start_date = latest_date - timedelta(days=7)
            week_jobs = JobPosting.objects.filter(
                posted_at__date__gte=week_start_date,
                is_active=True
            ).count()
        else:
            week_jobs = 0
        
        # Calculate date range
        if daily_stats.exists():
            start_date = daily_stats.first().date
            end_date = daily_stats.last().date
        else:
            start_date = timezone.now().date()
            end_date = timezone.now().date()
        
        summary = {
            'total_jobs': total_jobs,
            'today_jobs': today_jobs,
            'week_jobs': week_jobs,
            'total_companies': total_companies,
            'date_range': {
                'start': start_date.isoformat(),
                'end': end_date.isoformat(),
            }
        }
        
        data = {
            'summary': summary,
            'daily_stats': DailyStatsSerializer(daily_stats, many=True).data,
        }
        
        serializer = StatsResponseSerializer(data)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def search(self, request):
        """Enhanced search endpoint."""
        query = request.query_params.get('q', '')
        
        if not query:
            return self.list(request)
        
        # Simple search using Q objects
        queryset = self.get_queryset().filter(
            Q(title__icontains=query) |
            Q(description__icontains=query) |
            Q(company__name__icontains=query) |
            Q(location__raw__icontains=query)
        )
        
        # Apply filters
        queryset = self.filter_queryset(queryset)
        
        # Paginate
        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)


class HealthViewSet(viewsets.ViewSet):
    """Health check endpoint."""
    
    @action(detail=False, methods=['get'])
    def health(self, request):
        """Health check."""
        data = {
            'status': 'healthy',
            'timestamp': timezone.now(),
            'database': 'connected',
        }
        
        serializer = HealthSerializer(data)
        return Response(serializer.data) 


class SalaryAnalyticsViewSet(viewsets.ViewSet):
    """Salary analytics and insights."""
    
    def list(self, request):
        """Get comprehensive salary analytics."""
        # Get query parameters
        experience_level = request.query_params.get('experience_level', '')
        location = request.query_params.get('location', '')
        skills = request.query_params.getlist('skills', [])
        
        # Base queryset
        queryset = JobPosting.objects.filter(
            is_active=True,
            salary_min__isnull=False,
            salary_max__isnull=False
        )
        
        # Apply filters
        if experience_level:
            queryset = queryset.filter(experience_level=experience_level)
        if location:
            queryset = queryset.filter(location__raw__icontains=location)
        if skills:
            queryset = queryset.filter(job_skills__skill__name__in=skills).distinct()
        
        # Calculate salary statistics
        salary_stats = queryset.aggregate(
            avg_min=Avg('salary_min'),
            avg_max=Avg('salary_max'),
            min_salary=Min('salary_min'),
            max_salary=Max('salary_max'),
            total_jobs=Count('id')
        )
        
        # Salary distribution by experience level
        experience_salary = queryset.values('experience_level').annotate(
            avg_min=Avg('salary_min'),
            avg_max=Avg('salary_max'),
            count=Count('id')
        ).order_by('experience_level')
        
        # Top paying companies
        top_companies = queryset.values('company__name').annotate(
            avg_salary=Avg((F('salary_min') + F('salary_max')) / 2),
            count=Count('id')
        ).order_by('-avg_salary')[:10]
        
        # Salary range distribution
        salary_ranges = []
        ranges = [
            (0, 50000, 'Under $50K'),
            (50000, 75000, '$50K - $75K'),
            (75000, 100000, '$75K - $100K'),
            (100000, 125000, '$100K - $125K'),
            (125000, 150000, '$125K - $150K'),
            (150000, 200000, '$150K - $200K'),
            (200000, float('inf'), 'Over $200K')
        ]
        
        for min_range, max_range, label in ranges:
            if max_range == float('inf'):
                count = queryset.filter(salary_max__gte=min_range).count()
            else:
                count = queryset.filter(
                    salary_max__gte=min_range,
                    salary_max__lt=max_range
                ).count()
            salary_ranges.append({
                'range': label,
                'count': count,
                'percentage': round((count / salary_stats['total_jobs']) * 100, 1) if salary_stats['total_jobs'] > 0 else 0
            })
        
        # Salary trends over time (last 30 days)
        thirty_days_ago = timezone.now() - timedelta(days=30)
        daily_salary = queryset.filter(
            posted_at__gte=thirty_days_ago
        ).extra(
            select={'day': 'date(posted_at)'}
        ).values('day').annotate(
            avg_salary=Avg((F('salary_min') + F('salary_max')) / 2),
            count=Count('id')
        ).order_by('day')
        
        # Skills vs Salary analysis
        skills_salary = queryset.values('job_skills__skill__name').annotate(
            avg_salary=Avg((F('salary_min') + F('salary_max')) / 2),
            count=Count('id')
        ).filter(
            job_skills__skill__name__isnull=False,
            count__gte=3  # Only include skills with at least 3 jobs
        ).order_by('-avg_salary')[:15]
        
        # Remote vs On-site salary comparison
        remote_salary = queryset.values('location__is_remote').annotate(
            avg_salary=Avg((F('salary_min') + F('salary_max')) / 2),
            count=Count('id')
        )
        
        return Response({
            'summary': {
                'total_jobs_with_salary': salary_stats['total_jobs'],
                'average_salary_range': {
                    'min': round(salary_stats['avg_min'] or 0),
                    'max': round(salary_stats['avg_max'] or 0)
                },
                'salary_range': {
                    'min': salary_stats['min_salary'] or 0,
                    'max': salary_stats['max_salary'] or 0
                }
            },
            'experience_level_analysis': list(experience_salary),
            'top_paying_companies': list(top_companies),
            'salary_distribution': salary_ranges,
            'daily_salary_trends': list(daily_salary),
            'skills_salary_analysis': list(skills_salary),
            'remote_vs_onsite': list(remote_salary),
            'currency_breakdown': list(queryset.values('currency').annotate(
                count=Count('id')
            ).order_by('-count'))
        }) 