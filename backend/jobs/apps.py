from django.apps import AppConfig
import threading
import time


class JobsConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'jobs'

    def ready(self):
        """Run when Django starts."""
        # Only run in the main thread to avoid running multiple times
        if threading.current_thread() is threading.main_thread():
            # Import here to avoid circular imports
            from django.core.management import call_command
            from django.db import connection
            
            # Wait a bit for the database to be ready
            time.sleep(2)
            
            try:
                # Check if we have any jobs in the database
                from .models import JobPosting
                if JobPosting.objects.count() == 0:
                    print("No jobs found in database. Populating with real jobs...")
                    call_command('populate_jobs', '--sources=remotive,github,indeed,linkedin,glassdoor', '--limit=20')
                    print("Job population completed!")
                else:
                    print(f"Found {JobPosting.objects.count()} existing jobs in database.")
            except Exception as e:
                print(f"Error during job population: {e}") 