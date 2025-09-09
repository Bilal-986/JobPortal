"""
Celery tasks for automated job scraping.
"""

from celery import shared_task
from django.conf import settings
from .service import JobScrapingService


@shared_task
def scrape_jobs_task():
    """
    Celery task to scrape jobs from all enabled providers.
    """
    service = JobScrapingService()
    
    results = service.scrape_all_providers(
        query=getattr(settings, 'SCRAPING_QUERY', 'software developer'),
        location=getattr(settings, 'SCRAPING_LOCATION', 'remote'),
        days_back=getattr(settings, 'SCRAPING_DAYS_BACK', 7)
    )
    
    return results


@shared_task
def cleanup_old_jobs_task():
    """
    Celery task to clean up old job postings.
    """
    service = JobScrapingService()
    
    days_old = getattr(settings, 'SCRAPING_CLEANUP_DAYS', 30)
    cleaned_count = service.cleanup_old_jobs(days_old=days_old)
    
    return {'cleaned_count': cleaned_count}


@shared_task
def update_daily_stats_task():
    """
    Celery task to update daily job statistics.
    """
    service = JobScrapingService()
    
    stats = service.update_daily_stats()
    
    return stats


@shared_task
def full_scraping_workflow_task():
    """
    Complete scraping workflow: scrape jobs, cleanup old ones, and update stats.
    """
    service = JobScrapingService()
    
    # Step 1: Scrape new jobs
    scraping_results = service.scrape_all_providers(
        query=getattr(settings, 'SCRAPING_QUERY', 'software developer'),
        location=getattr(settings, 'SCRAPING_LOCATION', 'remote'),
        days_back=getattr(settings, 'SCRAPING_DAYS_BACK', 7)
    )
    
    # Step 2: Cleanup old jobs
    days_old = getattr(settings, 'SCRAPING_CLEANUP_DAYS', 30)
    cleaned_count = service.cleanup_old_jobs(days_old=days_old)
    
    # Step 3: Update statistics
    stats = service.update_daily_stats()
    
    return {
        'scraping_results': scraping_results,
        'cleaned_count': cleaned_count,
        'stats': stats
    } 