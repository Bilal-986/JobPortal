"""
Celery configuration for job market dashboard.
"""

import os
from celery import Celery
from django.conf import settings

# Set the default Django settings module for the 'celery' program.
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')

app = Celery('job_market_dashboard')

# Using a string here means the worker doesn't have to serialize
# the configuration object to child processes.
app.config_from_object('django.conf:settings', namespace='CELERY')

# Load task modules from all registered Django apps.
app.autodiscover_tasks()


# Celery Beat Schedule for automated job scraping
app.conf.beat_schedule = {
    'scrape-jobs-every-6-hours': {
        'task': 'scrapers.tasks.full_scraping_workflow_task',
        'schedule': 21600.0,  # 6 hours in seconds
    },
    'update-daily-stats': {
        'task': 'scrapers.tasks.update_daily_stats_task',
        'schedule': 86400.0,  # 24 hours in seconds
    },
    'cleanup-old-jobs-daily': {
        'task': 'scrapers.tasks.cleanup_old_jobs_task',
        'schedule': 86400.0,  # 24 hours in seconds
    },
}


@app.task(bind=True)
def debug_task(self):
    print(f'Request: {self.request!r}') 