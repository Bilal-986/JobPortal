"""
Celery tasks for job market dashboard.
"""

from celery import shared_task
from django.utils import timezone
from datetime import datetime, timedelta
from django.db import transaction
from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync
import json

from .models import (
    JobPosting, Company, Location, Skill, SourceSite, 
    JobSkill, DailyJobStat
)
from scrapers.providers.remoteok import RemoteOKProvider
from scrapers.providers.indeed import IndeedProvider
from scrapers.providers.glassdoor import GlassdoorProvider
from scrapers.providers.linkedin import LinkedInProvider


@shared_task
def run_scheduled_scrapes():
    """
    Run scheduled job scraping for all enabled providers.
    """
    print("Starting scheduled job scraping...")
    
    # Seed queries for different job types
    seed_queries = [
        "python developer",
        "react developer", 
        "data scientist",
        "software engineer",
        "frontend developer",
        "backend developer",
        "devops engineer",
        "product manager",
        "ui ux designer",
        "machine learning engineer"
    ]
    
    # Major cities for location-based searches
    seed_locations = [
        "Remote",
        "Lahore",
        "Karachi", 
        "Islamabad",
        "New York",
        "London",
        "San Francisco",
        "Toronto",
        "Berlin",
        "Singapore"
    ]
    
    # Initialize providers
    providers = [
        RemoteOKProvider(),
        IndeedProvider(),
        GlassdoorProvider(),
        LinkedInProvider()
    ]
    
    total_jobs_processed = 0
    
    for provider in providers:
        if not provider.is_enabled():
            print(f"Skipping disabled provider: {provider.get_provider_name()}")
            continue
            
        print(f"Scraping from {provider.get_provider_name()}...")
        
        try:
            # Search with different queries and locations
            for query in seed_queries:
                for location in seed_locations:
                    try:
                        jobs = provider.search(
                            query=query,
                            location=location,
                            days_back=7
                        )
                        
                        for job in jobs:
                            try:
                                upsert_normalized_job.delay(job.dict())
                                total_jobs_processed += 1
                            except Exception as e:
                                print(f"Error upserting job: {e}")
                                continue
                                
                    except Exception as e:
                        print(f"Error searching {provider.get_provider_name()} with query '{query}' location '{location}': {e}")
                        continue
                        
        except Exception as e:
            print(f"Error with provider {provider.get_provider_name()}: {e}")
            continue
    
    print(f"Scheduled scraping completed. Processed {total_jobs_processed} jobs.")
    return total_jobs_processed


@shared_task
def upsert_normalized_job(job_data):
    """
    Upsert a normalized job posting.
    
    Args:
        job_data: Dictionary containing normalized job data
    """
    try:
        with transaction.atomic():
            # Get or create source site
            source_site, _ = SourceSite.objects.get_or_create(
                name=job_data['source'],
                defaults={'base_url': f"https://{job_data['source'].lower()}.com"}
            )
            
            # Get or create company
            company, _ = Company.objects.get_or_create(
                name=job_data['company']
            )
            
            # Get or create location
            location = None
            if job_data.get('location_raw'):
                location, _ = Location.objects.get_or_create(
                    raw=job_data['location_raw'],
                    defaults={
                        'city': job_data.get('city'),
                        'country': job_data.get('country'),
                        'is_remote': 'remote' in job_data['location_raw'].lower() if job_data['location_raw'] else False
                    }
                )
            
            # Check if job already exists
            existing_job = JobPosting.objects.filter(
                fingerprint=job_data.get('fingerprint')
            ).first()
            
            if existing_job:
                # Update existing job
                existing_job.title = job_data['title']
                existing_job.description = job_data['description']
                existing_job.salary_min = job_data.get('salary_min')
                existing_job.salary_max = job_data.get('salary_max')
                existing_job.currency = job_data.get('currency')
                existing_job.employment_type = job_data.get('employment_type')
                existing_job.experience_level = job_data.get('experience_level')
                existing_job.scraped_at = timezone.now()
                existing_job.save()
                
                job = existing_job
                is_new = False
            else:
                # Create new job
                job = JobPosting.objects.create(
                    source=source_site,
                    external_id=job_data['external_id'],
                    url=job_data['url'],
                    title=job_data['title'],
                    company=company,
                    location=location,
                    salary_min=job_data.get('salary_min'),
                    salary_max=job_data.get('salary_max'),
                    currency=job_data.get('currency'),
                    employment_type=job_data.get('employment_type'),
                    experience_level=job_data.get('experience_level'),
                    description=job_data['description'],
                    posted_at=job_data['posted_at'],
                    fingerprint=job_data.get('fingerprint')
                )
                is_new = True
            
            # Handle skills
            if job_data.get('skills'):
                for skill_name in job_data['skills']:
                    skill, _ = Skill.objects.get_or_create(name=skill_name)
                    JobSkill.objects.get_or_create(job=job, skill=skill)
            
            # Broadcast to WebSocket if new job
            if is_new:
                broadcast_new_job.delay(job.id)
        
        return job.id
        
    except Exception as e:
        print(f"Error upserting job: {e}")
        raise


@shared_task
def recompute_daily_stats():
    """
    Recompute daily job statistics for analytics.
    """
    print("Recomputing daily job statistics...")
    
    # Get date range (last 60 days)
    end_date = timezone.now().date()
    start_date = end_date - timedelta(days=60)
    
    # Clear existing stats for the date range
    DailyJobStat.objects.filter(
        date__gte=start_date,
        date__lte=end_date
    ).delete()
    
    # Get all jobs in the date range
    jobs = JobPosting.objects.filter(
        posted_at__date__gte=start_date,
        posted_at__date__lte=end_date,
        is_active=True
    ).select_related('location')
    
    stats_created = 0
    
    # Group by date, role, city, country
    for job in jobs:
        try:
            # Extract role key from title
            role_key = _extract_role_key(job.title)
            
            # Get location info
            city = job.location.city if job.location else None
            country = job.location.country if job.location else None
            
            # Create or update daily stat
            stat, created = DailyJobStat.objects.get_or_create(
                date=job.posted_at.date(),
                role_key=role_key,
                city=city,
                country=country,
                defaults={'count': 1}
            )
            
            if not created:
                stat.count += 1
                stat.save()
            
            stats_created += 1
            
        except Exception as e:
            print(f"Error processing job {job.id} for stats: {e}")
            continue
    
    print(f"Daily stats recomputation completed. Created {stats_created} stat entries.")
    return stats_created


@shared_task
def broadcast_new_job(job_id):
    """
    Broadcast new job to WebSocket clients.
    
    Args:
        job_id: ID of the new job
    """
    try:
        job = JobPosting.objects.select_related('company', 'location', 'source').get(id=job_id)
        
        # Prepare job data for WebSocket
        job_data = {
            'id': job.id,
            'title': job.title,
            'company': job.company.name,
            'location': job.location.raw if job.location else None,
            'posted_at': job.posted_at.isoformat(),
            'source': job.source.name,
            'url': job.url
        }
        
        # Broadcast to jobs channel
        channel_layer = get_channel_layer()
        async_to_sync(channel_layer.group_send)(
            "jobs",
            {
                "type": "job.created",
                "job": job_data
            }
        )
        
        print(f"Broadcasted new job {job_id} to WebSocket clients")
        
    except JobPosting.DoesNotExist:
        print(f"Job {job_id} not found for broadcasting")
    except Exception as e:
        print(f"Error broadcasting job {job_id}: {e}")


def _extract_role_key(title: str) -> str:
    """
    Extract normalized role key from job title.
    
    Args:
        title: Job title
        
    Returns:
        Normalized role key
    """
    title_lower = title.lower()
    
    # Role mappings
    role_mappings = {
        'software engineer': 'software-engineer',
        'software developer': 'software-developer',
        'full stack': 'full-stack-developer',
        'frontend': 'frontend-developer',
        'backend': 'backend-developer',
        'data scientist': 'data-scientist',
        'data engineer': 'data-engineer',
        'machine learning': 'ml-engineer',
        'devops': 'devops-engineer',
        'product manager': 'product-manager',
        'ui/ux': 'ui-ux-designer',
        'ux designer': 'ui-ux-designer',
        'ui designer': 'ui-ux-designer',
        'python': 'python-developer',
        'react': 'react-developer',
        'javascript': 'javascript-developer',
        'java': 'java-developer',
        'node.js': 'nodejs-developer',
        'nodejs': 'nodejs-developer',
    }
    
    for pattern, role_key in role_mappings.items():
        if pattern in title_lower:
            return role_key
    
    # Fallback: extract first meaningful word
    words = title_lower.split()
    if words:
        return words[0]
    
    return 'other' 