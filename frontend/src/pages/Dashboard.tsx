import React from 'react';
import { useGetDailyStatsQuery } from '../store/api';
import { BarChart3, TrendingUp, Users, Briefcase, Sparkles, Zap, Target, Award } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Dashboard() {
  const { data: stats, isLoading, error } = useGetDailyStatsQuery({
    days: 30,
    role_key: '',
    city: '',
    country: '',
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Oops! Something went wrong</h2>
          <p className="text-gray-600">Failed to load dashboard data</p>
        </div>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total Jobs',
      value: stats?.summary?.total_jobs || 0,
      icon: Briefcase,
      gradient: 'from-blue-500 to-purple-600',
      description: 'Available positions',
      change: '+12%',
      changeType: 'positive'
    },
    {
      title: 'New Jobs',
      value: stats?.summary?.today_jobs || 0,
      icon: Sparkles,
      gradient: 'from-green-400 to-blue-500',
      description: 'Posted today',
      change: '+8%',
      changeType: 'positive'
    },
    {
      title: 'Active Jobs',
      value: stats?.summary?.week_jobs || 0,
      icon: TrendingUp,
      gradient: 'from-orange-400 to-red-500',
      description: 'Currently hiring',
      change: '+5%',
      changeType: 'positive'
    },
    {
      title: 'Companies',
      value: stats?.summary?.total_companies || 0,
      icon: Users,
      gradient: 'from-purple-400 to-pink-500',
      description: 'Hiring partners',
      change: '+3%',
      changeType: 'positive'
    }
  ];

  const quickActions = [
    {
      title: 'Search Jobs',
      description: 'Find your next opportunity',
      icon: Target,
      gradient: 'from-blue-500 to-cyan-500',
      href: '/jobs'
    },
    {
      title: 'View Trends',
      description: 'Market insights & analytics',
      icon: BarChart3,
      gradient: 'from-purple-500 to-pink-500',
      href: '/trends'
    },
    {
      title: 'Job Alerts',
      description: 'Get notified of new positions',
      icon: Zap,
      gradient: 'from-green-500 to-emerald-500',
      href: '#'
    },
    {
      title: 'Career Tips',
      description: 'Expert advice & resources',
      icon: Award,
      gradient: 'from-orange-500 to-red-500',
      href: '#'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 opacity-10"></div>
        <div className="relative container-modern section-modern">
          <div className="text-center mb-12 animate-fadeIn">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl mb-6 shadow-strong animate-float">
              <Briefcase className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-gradient mb-4 text-shadow">
              Job Market Dashboard
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
              Discover the latest opportunities in tech. Real-time insights, trending skills, and direct connections to top companies.
            </p>
            <div className="flex items-center justify-center mt-6 space-x-4">
              <div className="flex items-center space-x-2 bg-white px-4 py-2 rounded-full shadow-soft">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium text-gray-700">Live Data</span>
              </div>
              <div className="flex items-center space-x-2 bg-white px-4 py-2 rounded-full shadow-soft">
                <Sparkles className="w-4 h-4 text-purple-500" />
                <span className="text-sm font-medium text-gray-700">AI Powered</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="container-modern -mt-8 mb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statCards.map((stat, index) => (
            <div
              key={stat.title}
              className="card animate-slideInUp"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-12 h-12 bg-gradient-to-r ${stat.gradient} rounded-xl flex items-center justify-center shadow-lg`}>
                    <stat.icon className="w-6 h-6 text-white" />
                  </div>
                  <div className="text-right">
                    <span className={`text-sm font-medium ${stat.changeType === 'positive' ? 'text-green-600' : 'text-red-600'}`}>
                      {stat.change}
                    </span>
                  </div>
                </div>
                <div className="mb-2">
                  <h3 className="text-2xl font-bold text-gray-900">{stat.value.toLocaleString()}</h3>
                  <p className="text-gray-600 text-sm">{stat.description}</p>
                </div>
                <h4 className="text-lg font-semibold text-gray-800">{stat.title}</h4>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="container-modern mb-12">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Quick Actions</h2>
          <p className="text-gray-600">Get started with these powerful features</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {quickActions.map((action, index) => (
            <div
              key={action.title}
              className="card hover:shadow-strong transform hover:scale-105 transition-all duration-300 ease-out cursor-pointer animate-scaleIn"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="p-6 text-center">
                <div className={`w-16 h-16 bg-gradient-to-r ${action.gradient} rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg`}>
                  <action.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{action.title}</h3>
                <p className="text-gray-600 text-sm">{action.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Market Insights */}
      <div className="container-modern mb-12">
        <div className="card-glass p-8">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Market Insights</h2>
            <p className="text-gray-600">Stay ahead with real-time market trends</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                <TrendingUp className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Growing Demand</h3>
              <p className="text-gray-600 text-sm">Software engineering roles are in high demand with 15% growth this quarter</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-green-400 to-blue-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                <Users className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Remote First</h3>
              <p className="text-gray-600 text-sm">78% of companies now offer remote work options</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-r from-orange-400 to-red-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                <Award className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Top Skills</h3>
              <p className="text-gray-600 text-sm">React, Python, and AWS are the most sought-after skills</p>
            </div>
          </div>
        </div>
      </div>

      {/* Call to Action */}
      <div className="container-modern mb-12">
        <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 rounded-3xl p-8 md:p-12 text-center text-white shadow-strong">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Find Your Dream Job?</h2>
            <p className="text-xl mb-8 opacity-90">
              Join thousands of developers who have found their perfect role through our platform
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button className="btn-success text-lg px-8 py-4">
                <Briefcase className="w-5 h-5 mr-2 inline" />
                Browse Jobs
              </button>
              <button className="btn-secondary text-lg px-8 py-4">
                <BarChart3 className="w-5 h-5 mr-2 inline" />
                View Analytics
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 