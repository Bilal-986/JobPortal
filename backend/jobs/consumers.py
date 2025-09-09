"""
WebSocket consumers for real-time updates.
"""

import json
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from django.utils import timezone
from django.db.models import Sum
from datetime import timedelta
from .models import JobPosting, DailyJobStat


class JobsStreamConsumer(AsyncWebsocketConsumer):
    """WebSocket consumer for job stream updates."""
    
    async def connect(self):
        """Handle WebSocket connection."""
        # Join the jobs group
        await self.channel_layer.group_add("jobs", self.channel_name)
        await self.accept()
        
        # Send connection confirmation
        await self.send(text_data=json.dumps({
            'type': 'connection.established',
            'message': 'Connected to job stream'
        }))
    
    async def disconnect(self, close_code):
        """Handle WebSocket disconnection."""
        # Leave the jobs group
        await self.channel_layer.group_discard("jobs", self.channel_name)
    
    async def receive(self, text_data):
        """Handle incoming WebSocket messages."""
        try:
            data = json.loads(text_data)
            message_type = data.get('type')
            
            if message_type == 'ping':
                await self.send(text_data=json.dumps({
                    'type': 'pong',
                    'timestamp': timezone.now().isoformat()
                }))
            elif message_type == 'subscribe':
                # Handle subscription to specific filters
                filters = data.get('filters', {})
                await self.handle_subscription(filters)
            else:
                await self.send(text_data=json.dumps({
                    'type': 'error',
                    'message': 'Unknown message type'
                }))
                
        except json.JSONDecodeError:
            await self.send(text_data=json.dumps({
                'type': 'error',
                'message': 'Invalid JSON'
            }))
        except Exception as e:
            await self.send(text_data=json.dumps({
                'type': 'error',
                'message': str(e)
            }))
    
    async def handle_subscription(self, filters):
        """Handle subscription to filtered job updates."""
        # Store filters in channel session for future use
        self.filters = filters
        
        await self.send(text_data=json.dumps({
            'type': 'subscription.confirmed',
            'filters': filters
        }))
    
    async def job_created(self, event):
        """Handle job.created event from channel layer."""
        job_data = event['job']
        
        # Check if job matches current filters
        if hasattr(self, 'filters') and self.filters:
            if not self.job_matches_filters(job_data, self.filters):
                return
        
        # Send job data to client
        await self.send(text_data=json.dumps({
            'type': 'job.created',
            'job': job_data
        }))
    
    def job_matches_filters(self, job_data, filters):
        """Check if job matches the given filters."""
        # Simple filter matching logic
        if filters.get('location'):
            if not job_data.get('location') or filters['location'].lower() not in job_data['location'].lower():
                return False
        
        if filters.get('company'):
            if not job_data.get('company') or filters['company'].lower() not in job_data['company'].lower():
                return False
        
        if filters.get('title'):
            if not job_data.get('title') or filters['title'].lower() not in job_data['title'].lower():
                return False
        
        return True


class StatsStreamConsumer(AsyncWebsocketConsumer):
    """WebSocket consumer for statistics stream updates."""
    
    async def connect(self):
        """Handle WebSocket connection."""
        # Join the stats group
        await self.channel_layer.group_add("stats", self.channel_name)
        await self.accept()
        
        # Send connection confirmation
        await self.send(text_data=json.dumps({
            'type': 'connection.established',
            'message': 'Connected to stats stream'
        }))
    
    async def disconnect(self, close_code):
        """Handle WebSocket disconnection."""
        # Leave the stats group
        await self.channel_layer.group_discard("stats", self.channel_name)
    
    async def receive(self, text_data):
        """Handle incoming WebSocket messages."""
        try:
            data = json.loads(text_data)
            message_type = data.get('type')
            
            if message_type == 'ping':
                await self.send(text_data=json.dumps({
                    'type': 'pong',
                    'timestamp': timezone.now().isoformat()
                }))
            elif message_type == 'get_stats':
                # Send current statistics
                stats_params = data.get('params', {})
                stats = await self.get_current_stats(stats_params)
                await self.send(text_data=json.dumps({
                    'type': 'stats.update',
                    'stats': stats
                }))
            else:
                await self.send(text_data=json.dumps({
                    'type': 'error',
                    'message': 'Unknown message type'
                }))
                
        except json.JSONDecodeError:
            await self.send(text_data=json.dumps({
                'type': 'error',
                'message': 'Invalid JSON'
            }))
        except Exception as e:
            await self.send(text_data=json.dumps({
                'type': 'error',
                'message': str(e)
            }))
    
    @database_sync_to_async
    def get_current_stats(self, params):
        """Get current statistics based on parameters."""
        try:
            # Get date range
            days = params.get('days', 30)
            end_date = timezone.now().date()
            start_date = end_date - timedelta(days=days)
            
            # Get role and location filters
            role_key = params.get('role_key')
            city = params.get('city')
            country = params.get('country')
            
            # Build query
            queryset = DailyJobStat.objects.filter(
                date__gte=start_date,
                date__lte=end_date
            )
            
            if role_key:
                queryset = queryset.filter(role_key=role_key)
            if city:
                queryset = queryset.filter(city=city)
            if country:
                queryset = queryset.filter(country=country)
            
            # Get stats
            stats = list(queryset.values('date', 'role_key', 'city', 'country', 'count'))
            
            # Get summary stats
            total_jobs = queryset.aggregate(total=Sum('count'))['total'] or 0
            today_jobs = queryset.filter(date=end_date).aggregate(total=Sum('count'))['total'] or 0
            week_jobs = queryset.filter(date__gte=end_date - timedelta(days=7)).aggregate(total=Sum('count'))['total'] or 0
            
            return {
                'daily_stats': stats,
                'summary': {
                    'total_jobs': total_jobs,
                    'today_jobs': today_jobs,
                    'week_jobs': week_jobs,
                    'date_range': {
                        'start': start_date.isoformat(),
                        'end': end_date.isoformat()
                    }
                }
            }
            
        except Exception as e:
            return {
                'error': str(e),
                'daily_stats': [],
                'summary': {
                    'total_jobs': 0,
                    'today_jobs': 0,
                    'week_jobs': 0
                }
            }
    
    async def stats_updated(self, event):
        """Handle stats.updated event from channel layer."""
        stats_data = event['stats']
        
        await self.send(text_data=json.dumps({
            'type': 'stats.updated',
            'stats': stats_data
        })) 

import json
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from .models import JobPosting
from django.utils import timezone
from datetime import timedelta


class JobNotificationConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        """Handle WebSocket connection."""
        await self.accept()
        await self.channel_layer.group_add("job_notifications", self.channel_name)
        
        # Send initial connection confirmation
        await self.send(text_data=json.dumps({
            'type': 'connection_established',
            'message': 'Connected to job notifications'
        }))

    async def disconnect(self, close_code):
        """Handle WebSocket disconnection."""
        await self.channel_layer.group_discard("job_notifications", self.channel_name)

    async def receive(self, text_data):
        """Handle incoming WebSocket messages."""
        try:
            data = json.loads(text_data)
            message_type = data.get('type')
            
            if message_type == 'subscribe_to_jobs':
                await self.handle_job_subscription(data)
            elif message_type == 'get_recent_jobs':
                await self.send_recent_jobs()
        except json.JSONDecodeError:
            await self.send(text_data=json.dumps({
                'type': 'error',
                'message': 'Invalid JSON format'
            }))

    async def handle_job_subscription(self, data):
        """Handle job subscription requests."""
        filters = data.get('filters', {})
        await self.send(text_data=json.dumps({
            'type': 'subscription_confirmed',
            'filters': filters,
            'message': 'Subscribed to job notifications'
        }))

    async def send_recent_jobs(self):
        """Send recent job postings."""
        recent_jobs = await self.get_recent_jobs()
        await self.send(text_data=json.dumps({
            'type': 'recent_jobs',
            'jobs': recent_jobs
        }))

    async def job_notification(self, event):
        """Send job notification to WebSocket."""
        await self.send(text_data=json.dumps({
            'type': 'new_job',
            'job': event['job'],
            'timestamp': event['timestamp']
        }))

    async def stats_update(self, event):
        """Send stats update to WebSocket."""
        await self.send(text_data=json.dumps({
            'type': 'stats_update',
            'stats': event['stats'],
            'timestamp': event['timestamp']
        }))

    @database_sync_to_async
    def get_recent_jobs(self):
        """Get recent job postings from database."""
        recent_jobs = JobPosting.objects.filter(
            is_active=True,
            posted_at__gte=timezone.now() - timedelta(hours=24)
        ).order_by('-posted_at')[:10]
        
        return [
            {
                'id': job.id,
                'title': job.title,
                'company': job.company.name,
                'location': job.location.raw if job.location else 'Remote',
                'salary_range': f"${job.salary_min:,} - ${job.salary_max:,}" if job.salary_min and job.salary_max else 'Not specified',
                'posted_at': job.posted_at.isoformat(),
                'url': job.url,
                'source': job.source.name
            }
            for job in recent_jobs
        ]


class StatsConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        """Handle WebSocket connection for stats."""
        await self.accept()
        await self.channel_layer.group_add("stats_updates", self.channel_name)
        
        await self.send(text_data=json.dumps({
            'type': 'connection_established',
            'message': 'Connected to stats updates'
        }))

    async def disconnect(self, close_code):
        """Handle WebSocket disconnection."""
        await self.channel_layer.group_discard("stats_updates", self.channel_name)

    async def stats_update(self, event):
        """Send stats update to WebSocket."""
        await self.send(text_data=json.dumps({
            'type': 'stats_update',
            'stats': event['stats'],
            'timestamp': event['timestamp']
        })) 