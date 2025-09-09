"""
DRF serializers for job market API.
"""

from rest_framework import serializers
from .models import (
    JobPosting, Company, Location, Skill, SourceSite, 
    JobSkill, DailyJobStat
)


class CompanySerializer(serializers.ModelSerializer):
    """Serializer for Company model."""
    
    class Meta:
        model = Company
        fields = ['id', 'name', 'website']


class LocationSerializer(serializers.ModelSerializer):
    """Serializer for Location model."""
    
    class Meta:
        model = Location
        fields = ['id', 'raw', 'city', 'country', 'is_remote']


class SkillSerializer(serializers.ModelSerializer):
    """Serializer for Skill model."""
    
    class Meta:
        model = Skill
        fields = ['id', 'name']


class SourceSiteSerializer(serializers.ModelSerializer):
    """Serializer for SourceSite model."""
    
    class Meta:
        model = SourceSite
        fields = ['id', 'name', 'base_url']


class JobSkillSerializer(serializers.ModelSerializer):
    """Serializer for JobSkill model."""
    skill = SkillSerializer(read_only=True)
    
    class Meta:
        model = JobSkill
        fields = ['skill']


class JobPostingListSerializer(serializers.ModelSerializer):
    """Serializer for JobPosting list view."""
    company = serializers.CharField(source='company.name')
    location = serializers.CharField(source='location.raw', allow_null=True)
    source = serializers.CharField(source='source.name')
    skills = serializers.SerializerMethodField()
    salary = serializers.SerializerMethodField()
    
    class Meta:
        model = JobPosting
        fields = [
            'id', 'title', 'company', 'location', 'salary', 
            'experience_level', 'employment_type', 'posted_at', 
            'source', 'url', 'skills'
        ]
    
    def get_skills(self, obj):
        """Get skills for the job."""
        return [job_skill.skill.name for job_skill in obj.job_skills.all()]
    
    def get_salary(self, obj):
        """Get salary information."""
        if obj.salary_min or obj.salary_max:
            return {
                'min': obj.salary_min,
                'max': obj.salary_max,
                'currency': obj.currency
            }
        return None


class JobPostingDetailSerializer(serializers.ModelSerializer):
    """Serializer for JobPosting detail view."""
    company = CompanySerializer(read_only=True)
    location = LocationSerializer(read_only=True)
    source = SourceSiteSerializer(read_only=True)
    skills = JobSkillSerializer(source='job_skills', many=True, read_only=True)
    salary = serializers.SerializerMethodField()
    
    class Meta:
        model = JobPosting
        fields = [
            'id', 'title', 'company', 'location', 'salary',
            'experience_level', 'employment_type', 'description',
            'posted_at', 'source', 'url', 'skills'
        ]
    
    def get_salary(self, obj):
        """Get salary information."""
        if obj.salary_min or obj.salary_max:
            return {
                'min': obj.salary_min,
                'max': obj.salary_max,
                'currency': obj.currency
            }
        return None


class FiltersSerializer(serializers.Serializer):
    """Serializer for filters endpoint."""
    locations = serializers.ListField(child=serializers.CharField())
    companies = serializers.ListField(child=serializers.CharField())
    sources = serializers.ListField(child=serializers.CharField())


class DailyStatsSerializer(serializers.ModelSerializer):
    """Serializer for daily statistics."""
    
    class Meta:
        model = DailyJobStat
        fields = ['date', 'total_jobs', 'new_jobs', 'active_jobs']


class StatsResponseSerializer(serializers.Serializer):
    """Serializer for stats response."""
    summary = serializers.DictField()
    daily_stats = DailyStatsSerializer(many=True)


class HealthSerializer(serializers.Serializer):
    """Serializer for health check endpoint."""
    status = serializers.CharField()
    timestamp = serializers.DateTimeField()
    database = serializers.CharField() 