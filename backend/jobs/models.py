"""
Data models for the job market dashboard.
"""

import hashlib
from django.db import models


class SourceSite(models.Model):
    """Job source website."""
    name = models.CharField(max_length=100, unique=True)  # e.g., "RemoteOK"
    base_url = models.URLField()
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name

    class Meta:
        ordering = ['name']


class Company(models.Model):
    """Company information."""
    name = models.CharField(max_length=255, db_index=True)
    website = models.URLField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name

    class Meta:
        verbose_name_plural = "Companies"
        ordering = ['name']


class Location(models.Model):
    """Job location information."""
    raw = models.CharField(max_length=255)  # e.g., "Lahore, PK (Hybrid)"
    city = models.CharField(max_length=128, null=True, blank=True, db_index=True)
    country = models.CharField(max_length=64, null=True, blank=True, db_index=True)
    is_remote = models.BooleanField(default=False, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.raw

    class Meta:
        ordering = ['raw']


class Skill(models.Model):
    """Job skills/tags."""
    name = models.CharField(max_length=64, unique=True, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name

    class Meta:
        ordering = ['name']


class JobPosting(models.Model):
    """Job posting with comprehensive information."""
    EMPLOYMENT_TYPE_CHOICES = [
        ('full-time', 'Full Time'),
        ('part-time', 'Part Time'),
        ('contract', 'Contract'),
        ('freelance', 'Freelance'),
        ('internship', 'Internship'),
    ]

    EXPERIENCE_LEVEL_CHOICES = [
        ('entry', 'Entry Level'),
        ('junior', 'Junior'),
        ('mid', 'Mid Level'),
        ('senior', 'Senior'),
        ('lead', 'Lead'),
        ('executive', 'Executive'),
    ]

    source = models.ForeignKey(SourceSite, on_delete=models.PROTECT)
    external_id = models.CharField(max_length=255, db_index=True)  # id on source
    url = models.URLField()
    title = models.CharField(max_length=255, db_index=True)
    company = models.ForeignKey(Company, on_delete=models.PROTECT)
    location = models.ForeignKey(Location, on_delete=models.SET_NULL, null=True, blank=True)
    
    # Salary information
    salary_min = models.IntegerField(null=True, blank=True, db_index=True)
    salary_max = models.IntegerField(null=True, blank=True, db_index=True)
    currency = models.CharField(max_length=8, null=True, blank=True)
    
    # Job details
    description = models.TextField()
    experience_level = models.CharField(max_length=20, choices=EXPERIENCE_LEVEL_CHOICES, null=True, blank=True, db_index=True)
    employment_type = models.CharField(max_length=20, choices=EMPLOYMENT_TYPE_CHOICES, null=True, blank=True, db_index=True)
    
    # Metadata
    posted_at = models.DateTimeField(db_index=True)
    is_active = models.BooleanField(default=True, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    # Deduplication
    fingerprint = models.CharField(max_length=64, unique=True, db_index=True)
    
    class Meta:
        ordering = ['-posted_at']
        indexes = [
            models.Index(fields=['posted_at', 'is_active']),
            models.Index(fields=['company', 'posted_at']),
            models.Index(fields=['experience_level', 'posted_at']),
            models.Index(fields=['employment_type', 'posted_at']),
        ]
    
    def __str__(self):
        return f"{self.title} at {self.company.name}"
    
    def _generate_fingerprint(self):
        """Generate a unique fingerprint for deduplication."""
        content = f"{self.title}{self.company.name}{self.external_id}{self.source.name}"
        return hashlib.sha256(content.encode()).hexdigest()
    
    def save(self, *args, **kwargs):
        if not self.fingerprint:
            self.fingerprint = self._generate_fingerprint()
        super().save(*args, **kwargs)


class JobSkill(models.Model):
    """Many-to-many relationship between jobs and skills."""
    job = models.ForeignKey(JobPosting, on_delete=models.CASCADE, related_name='job_skills')
    skill = models.ForeignKey(Skill, on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ['job', 'skill']
        ordering = ['skill__name']


class DailyJobStat(models.Model):
    """Daily statistics for job postings."""
    date = models.DateField(db_index=True)
    total_jobs = models.IntegerField(default=0)
    new_jobs = models.IntegerField(default=0)
    active_jobs = models.IntegerField(default=0)
    
    # Breakdown by experience level
    entry_level = models.IntegerField(default=0)
    junior = models.IntegerField(default=0)
    mid_level = models.IntegerField(default=0)
    senior = models.IntegerField(default=0)
    lead = models.IntegerField(default=0)
    executive = models.IntegerField(default=0)
    
    # Breakdown by employment type
    full_time = models.IntegerField(default=0)
    part_time = models.IntegerField(default=0)
    contract = models.IntegerField(default=0)
    freelance = models.IntegerField(default=0)
    internship = models.IntegerField(default=0)
    
    # Top skills
    top_skills = models.JSONField(default=dict)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ['date']
        ordering = ['-date'] 