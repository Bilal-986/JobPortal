"""
WebSocket routing for job market dashboard.
"""

from django.urls import re_path
from . import consumers

websocket_urlpatterns = [
    re_path(r'ws/jobs/$', consumers.JobNotificationConsumer.as_asgi()),
    re_path(r'ws/stats/$', consumers.StatsConsumer.as_asgi()),
] 