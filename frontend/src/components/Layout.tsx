import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Search, BarChart3, Briefcase, Sparkles, Menu, X, HelpCircle, Settings, Bell, DollarSign } from 'lucide-react';
import { cn } from '../utils/cn';
import KeyboardShortcuts from './KeyboardShortcuts';
import RealTimeNotifications from './RealTimeNotifications';

export default function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  const navigation = [
    { name: 'Dashboard', href: '/', icon: Home },
    { name: 'Jobs', href: '/jobs', icon: Search },
    { name: 'Trends', href: '/trends', icon: BarChart3 },
    { name: 'Salary Analytics', href: '/salary-analytics', icon: DollarSign },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Modern Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-200/50 shadow-soft">
        <div className="container-modern">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-3 group">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300 transform group-hover:scale-105">
                <Briefcase className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gradient">JobPortal</h1>
                <div className="flex items-center space-x-1">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-xs text-gray-500 font-medium">Live</span>
                </div>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-1">
              {navigation.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={cn(
                      "nav-link px-4 py-2 rounded-xl font-medium transition-all duration-300 ease-out flex items-center space-x-2",
                      isActive(item.href)
                        ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg"
                        : "text-gray-600 hover:text-blue-600 hover:bg-blue-50"
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.name}</span>
                    {isActive(item.href) && (
                      <div className="absolute bottom-0 left-0 w-full h-0.5 bg-white rounded-full"></div>
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Right Side Actions */}
            <div className="flex items-center space-x-3">
              {/* Real-time Notifications */}
              <RealTimeNotifications 
                isOpen={isNotificationsOpen}
                onClose={() => setIsNotificationsOpen(!isNotificationsOpen)}
              />

              {/* Settings */}
              <button className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all duration-300">
                <Settings className="w-5 h-5" />
              </button>

              {/* Help */}
              <button
                onClick={() => setIsHelpOpen(true)}
                className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all duration-300"
              >
                <HelpCircle className="w-5 h-5" />
              </button>

              {/* Mobile Menu Button */}
              <button className="md:hidden p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all duration-300">
                <Menu className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {children}
      </main>

      {/* Keyboard Shortcuts Modal */}
      <KeyboardShortcuts isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} />
    </div>
  );
} 