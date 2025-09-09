import React, { useState, useEffect, useRef } from 'react';
import { Bell, X, ExternalLink, DollarSign, MapPin, Building, Clock } from 'lucide-react';

interface JobNotification {
  id: number;
  title: string;
  company: string;
  location: string;
  salary_range: string;
  posted_at: string;
  url: string;
  source: string;
}

interface NotificationProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function RealTimeNotifications({ isOpen, onClose }: NotificationProps) {
  const [notifications, setNotifications] = useState<JobNotification[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    if (isOpen) {
      connectWebSocket();
    } else {
      disconnectWebSocket();
    }

    return () => {
      disconnectWebSocket();
    };
  }, [isOpen]);

  const connectWebSocket = () => {
    try {
      const ws = new WebSocket('ws://localhost:8001/ws/jobs/');
      
      ws.onopen = () => {
        setIsConnected(true);
        console.log('WebSocket connected');
        
        // Subscribe to job notifications
        ws.send(JSON.stringify({
          type: 'subscribe_to_jobs',
          filters: {}
        }));
      };

      ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        
        switch (data.type) {
          case 'new_job':
            handleNewJob(data.job);
            break;
          case 'recent_jobs':
            setNotifications(data.jobs || []);
            break;
          case 'connection_established':
            console.log('WebSocket connection established');
            break;
          default:
            console.log('Unknown message type:', data.type);
        }
      };

      ws.onclose = () => {
        setIsConnected(false);
        console.log('WebSocket disconnected');
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        setIsConnected(false);
      };

      wsRef.current = ws;
    } catch (error) {
      console.error('Failed to connect to WebSocket:', error);
    }
  };

  const disconnectWebSocket = () => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
  };

  const handleNewJob = (job: JobNotification) => {
    setNotifications(prev => [job, ...prev.slice(0, 9)]); // Keep only 10 most recent
    setUnreadCount(prev => prev + 1);
    
    // Show browser notification if permission granted
    if (Notification.permission === 'granted') {
      new Notification('New Job Posted!', {
        body: `${job.title} at ${job.company}`,
        icon: '/favicon.ico',
        tag: `job-${job.id}`
      });
    }
  };

  const markAsRead = () => {
    setUnreadCount(0);
  };

  const formatTimeAgo = (timestamp: string) => {
    const now = new Date();
    const posted = new Date(timestamp);
    const diffInMinutes = Math.floor((now.getTime() - posted.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  const requestNotificationPermission = () => {
    if (Notification.permission === 'default') {
      Notification.requestPermission();
    }
  };

  return (
    <>
      {/* Notification Bell with Badge */}
      <div className="relative">
        <button
          onClick={() => onClose()}
          className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all duration-300 relative group"
        >
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center animate-pulse">
              {unreadCount > 9 ? '9+' : unreadCount}
            </div>
          )}
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none whitespace-nowrap">
            {unreadCount > 0 ? `${unreadCount} new notifications` : 'No new notifications'}
          </div>
        </button>
      </div>

      {/* Notifications Panel */}
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div className="absolute inset-0 bg-black bg-opacity-50" onClick={onClose}></div>
          
          <div className="absolute right-0 top-0 h-full w-96 bg-white shadow-2xl transform transition-transform duration-300 ease-in-out">
            <div className="flex flex-col h-full">
              {/* Header */}
              <div className="flex items-center justify-between p-4 border-b border-gray-200">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                    <Bell className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Notifications</h3>
                    <div className="flex items-center space-x-2">
                      <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
                      <span className="text-sm text-gray-500">
                        {isConnected ? 'Live' : 'Disconnected'}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <button
                    onClick={requestNotificationPermission}
                    className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="Enable browser notifications"
                  >
                    <Bell className="w-4 h-4" />
                  </button>
                  <button
                    onClick={onClose}
                    className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Notifications List */}
              <div className="flex-1 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-gray-500">
                    <Bell className="w-12 h-12 mb-4 opacity-50" />
                    <p className="text-lg font-medium">No notifications yet</p>
                    <p className="text-sm">New job postings will appear here</p>
                  </div>
                ) : (
                  <div className="p-4 space-y-4">
                    {notifications.map((notification, index) => (
                      <div
                        key={`${notification.id}-${index}`}
                        className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-4 border border-blue-100 hover:border-blue-200 transition-all duration-300 cursor-pointer group"
                        onClick={() => window.open(notification.url, '_blank')}
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <h4 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-2">
                              {notification.title}
                            </h4>
                            <div className="flex items-center space-x-2 mt-1">
                              <Building className="w-3 h-3 text-gray-500" />
                              <span className="text-sm text-gray-600">{notification.company}</span>
                            </div>
                          </div>
                          <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-blue-500 transition-colors" />
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center space-x-2 text-sm text-gray-600">
                            <MapPin className="w-3 h-3" />
                            <span>{notification.location}</span>
                          </div>
                          
                          {notification.salary_range !== 'Not specified' && (
                            <div className="flex items-center space-x-2 text-sm text-green-600">
                              <DollarSign className="w-3 h-3" />
                              <span className="font-medium">{notification.salary_range}</span>
                            </div>
                          )}
                          
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2 text-xs text-gray-500">
                              <Clock className="w-3 h-3" />
                              <span>{formatTimeAgo(notification.posted_at)}</span>
                            </div>
                            <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
                              {notification.source}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="p-4 border-t border-gray-200">
                <button
                  onClick={markAsRead}
                  className="w-full py-2 px-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg font-medium hover:from-blue-600 hover:to-purple-700 transition-all duration-300"
                >
                  Mark All as Read
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
} 