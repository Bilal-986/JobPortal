import React, { useState, useEffect } from 'react';
import { useGetDailyStatsQuery, useGetFiltersQuery } from '../store/api';
import { StatsQuery } from '../types';
import { TrendingUp, Zap, Target, Activity, Calendar, BarChart3, PieChart, LineChart, Filter, Download, RefreshCw, TrendingDown, Users, MapPin, Globe, Clock, Eye, Share2 } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, PieChart as RechartsPieChart, Pie, Cell, LineChart as RechartsLineChart, Line } from 'recharts';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Trends() {
  const [filters, setFilters] = useState<StatsQuery>({
    days: 30,
    role_key: '',
    city: '',
    country: '',
  });

  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [viewMode, setViewMode] = useState<'charts' | 'insights'>('charts');

  const { data: statsData, isLoading, error, refetch } = useGetDailyStatsQuery(filters);
  const { data: filtersData } = useGetFiltersQuery();

  // Auto-refresh every 5 minutes
  useEffect(() => {
    const interval = setInterval(() => {
      refetch();
      setLastUpdated(new Date());
    }, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, [refetch]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refetch();
    setLastUpdated(new Date());
    setIsRefreshing(false);
  };

  const updateFilters = (newFilters: Partial<StatsQuery>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  const formatLastUpdated = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const chartData = statsData?.daily_stats?.map(stat => ({
    date: formatDate(stat.date),
    count: stat.total_jobs || 0,
    newJobs: stat.new_jobs || 0,
    activeJobs: stat.active_jobs || 0,
    fullDate: stat.date,
  })) || [];

  // Mock data for additional charts
  const sourceData = [
    { name: 'LinkedIn', value: 35, color: '#0077B5' },
    { name: 'Indeed', value: 30, color: '#003A9B' },
    { name: 'Glassdoor', value: 20, color: '#0CAA41' },
    { name: 'Others', value: 15, color: '#6B7280' },
  ];

  const topSkills = [
    { skill: 'React', demand: 85, growth: '+12%' },
    { skill: 'Python', demand: 78, growth: '+8%' },
    { skill: 'JavaScript', demand: 72, growth: '+15%' },
    { skill: 'AWS', demand: 68, growth: '+20%' },
    { skill: 'Node.js', demand: 65, growth: '+10%' },
  ];

  const roleOptions = [
    { value: '', label: 'All Roles' },
    { value: 'software-engineer', label: 'Software Engineer' },
    { value: 'python-developer', label: 'Python Developer' },
    { value: 'react-developer', label: 'React Developer' },
    { value: 'data-scientist', label: 'Data Scientist' },
    { value: 'devops-engineer', label: 'DevOps Engineer' },
    { value: 'product-manager', label: 'Product Manager' },
  ];

  const timeRangeOptions = [
    { value: 7, label: 'Last 7 days' },
    { value: 30, label: 'Last 30 days' },
    { value: 60, label: 'Last 60 days' },
  ];

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Oops! Something went wrong</h2>
          <p className="text-gray-600">Failed to load trends data</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-purple-600 via-blue-600 to-indigo-600 text-white py-12">
        <div className="container-modern">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl mb-6 shadow-strong animate-float">
              <BarChart3 className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4 text-shadow">
              Market Trends & Analytics
            </h1>
            <p className="text-xl opacity-90 max-w-3xl mx-auto">
              Deep insights into job market dynamics, skill demands, and industry trends
            </p>
            <div className="flex items-center justify-center mt-6 space-x-4">
              <div className="flex items-center space-x-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium">Live Data</span>
              </div>
              <div className="flex items-center space-x-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full">
                <Clock className="w-4 h-4" />
                <span className="text-sm font-medium">Updated {formatLastUpdated(lastUpdated)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container-modern py-8">
        {/* View Mode Toggle */}
        <div className="flex justify-center mb-8">
          <div className="bg-white rounded-2xl p-1 shadow-soft">
            <div className="flex space-x-1">
              <button
                onClick={() => setViewMode('charts')}
                className={`px-6 py-3 rounded-xl font-medium transition-all duration-300 ${
                  viewMode === 'charts'
                    ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-md'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <BarChart3 className="w-4 h-4 inline mr-2" />
                Charts
              </button>
              <button
                onClick={() => setViewMode('insights')}
                className={`px-6 py-3 rounded-xl font-medium transition-all duration-300 ${
                  viewMode === 'insights'
                    ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-md'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Eye className="w-4 h-4 inline mr-2" />
                Insights
              </button>
            </div>
          </div>
        </div>

        {/* Key Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="card animate-slideInUp" style={{ animationDelay: '0.1s' }}>
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
                <div className="text-right">
                  <span className="text-sm font-medium text-green-600">+15%</span>
                </div>
              </div>
              <div className="mb-2">
                <h3 className="text-2xl font-bold text-gray-900">
                  {statsData?.summary?.total_jobs?.toLocaleString() || '0'}
                </h3>
                <p className="text-gray-600 text-sm">Total Jobs</p>
              </div>
              <h4 className="text-lg font-semibold text-gray-800">Market Size</h4>
            </div>
          </div>

          <div className="card animate-slideInUp" style={{ animationDelay: '0.2s' }}>
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-gradient-to-r from-green-400 to-blue-500 rounded-xl flex items-center justify-center shadow-lg">
                  <Zap className="w-6 h-6 text-white" />
                </div>
                <div className="text-right">
                  <span className="text-sm font-medium text-green-600">+8%</span>
                </div>
              </div>
              <div className="mb-2">
                <h3 className="text-2xl font-bold text-gray-900">
                  {statsData?.summary?.today_jobs?.toLocaleString() || '0'}
                </h3>
                <p className="text-gray-600 text-sm">New Today</p>
              </div>
              <h4 className="text-lg font-semibold text-gray-800">Daily Growth</h4>
            </div>
          </div>

          <div className="card animate-slideInUp" style={{ animationDelay: '0.3s' }}>
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-gradient-to-r from-orange-400 to-red-500 rounded-xl flex items-center justify-center shadow-lg">
                  <Target className="w-6 h-6 text-white" />
                </div>
                <div className="text-right">
                  <span className="text-sm font-medium text-green-600">+12%</span>
                </div>
              </div>
              <div className="mb-2">
                <h3 className="text-2xl font-bold text-gray-900">
                  {statsData?.summary?.week_jobs?.toLocaleString() || '0'}
                </h3>
                <p className="text-gray-600 text-sm">This Week</p>
              </div>
              <h4 className="text-lg font-semibold text-gray-800">Active Jobs</h4>
            </div>
          </div>

          <div className="card animate-slideInUp" style={{ animationDelay: '0.4s' }}>
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-gradient-to-r from-purple-400 to-pink-500 rounded-xl flex items-center justify-center shadow-lg">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <div className="text-right">
                  <span className="text-sm font-medium text-green-600">+5%</span>
                </div>
              </div>
              <div className="mb-2">
                <h3 className="text-2xl font-bold text-gray-900">
                  {statsData?.summary?.total_companies?.toLocaleString() || '0'}
                </h3>
                <p className="text-gray-600 text-sm">Companies</p>
              </div>
              <h4 className="text-lg font-semibold text-gray-800">Hiring Partners</h4>
            </div>
          </div>
        </div>

        {/* Filters Section */}
        <div className="card-glass p-6 mb-8 animate-slideInUp" style={{ animationDelay: '0.5s' }}>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-600 rounded-xl flex items-center justify-center shadow-lg">
                <Filter className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">Analytics Filters</h2>
            </div>
            <div className="flex items-center space-x-2">
              <button 
                onClick={handleRefresh}
                disabled={isRefreshing}
                className="btn-secondary text-sm px-4 py-2 flex items-center space-x-2"
              >
                <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span>{isRefreshing ? 'Refreshing...' : 'Refresh'}</span>
              </button>
              <button className="btn-primary text-sm px-4 py-2 flex items-center space-x-2">
                <Download className="w-4 h-4" />
                <span>Export</span>
              </button>
              <button className="btn-secondary text-sm px-4 py-2 flex items-center space-x-2">
                <Share2 className="w-4 h-4" />
                <span>Share</span>
              </button>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="form-label">Time Range</label>
              <select
                value={filters.days}
                onChange={(e) => updateFilters({ days: parseInt(e.target.value) })}
                className="select"
              >
                {timeRangeOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="form-label">Role</label>
              <select
                value={filters.role_key}
                onChange={(e) => updateFilters({ role_key: e.target.value })}
                className="select"
              >
                {roleOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="form-label">City</label>
              <select
                value={filters.city}
                onChange={(e) => updateFilters({ city: e.target.value })}
                className="select"
              >
                <option value="">All Cities</option>
                {filtersData?.locations?.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="form-label">Country</label>
              <select
                value={filters.country}
                onChange={(e) => updateFilters({ country: e.target.value })}
                className="select"
              >
                <option value="">All Countries</option>
                {filtersData?.countries?.map((country) => (
                  <option key={country} value={country}>
                    {country}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {viewMode === 'charts' ? (
          <>
            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
              {/* Job Growth Trend */}
              <div className="card animate-scaleIn" style={{ animationDelay: '0.6s' }}>
                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-cyan-600 rounded-xl flex items-center justify-center shadow-lg">
                        <LineChart className="w-5 h-5 text-white" />
                      </div>
                      <h3 className="text-xl font-bold text-gray-900">Job Growth Trend</h3>
                    </div>
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                      <span>Total Jobs</span>
                    </div>
                  </div>
                  
                  {isLoading ? (
                    <div className="h-80 flex items-center justify-center">
                      <LoadingSpinner />
                    </div>
                  ) : chartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={320}>
                      <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 20, bottom: 10 }}>
                        <defs>
                          <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                        <XAxis 
                          dataKey="date" 
                          stroke="#6b7280"
                          fontSize={12}
                          tickLine={false}
                        />
                        <YAxis 
                          stroke="#6b7280"
                          fontSize={12}
                          tickLine={false}
                          axisLine={false}
                        />
                        <Tooltip 
                          contentStyle={{
                            backgroundColor: '#ffffff',
                            border: '1px solid #e5e7eb',
                            borderRadius: '12px',
                            color: '#374151',
                            boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)'
                          }}
                        />
                        <Area 
                          type="monotone" 
                          dataKey="count" 
                          stroke="#3b82f6" 
                          strokeWidth={3}
                          fillOpacity={1} 
                          fill="url(#colorCount)"
                          animationDuration={2000}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-80 flex items-center justify-center">
                      <div className="text-center">
                        <BarChart3 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-500">No data available</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* New vs Active Jobs */}
              <div className="card animate-scaleIn" style={{ animationDelay: '0.7s' }}>
                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg">
                        <BarChart3 className="w-5 h-5 text-white" />
                      </div>
                      <h3 className="text-xl font-bold text-gray-900">New vs Active Jobs</h3>
                    </div>
                    <div className="flex items-center space-x-4 text-sm">
                      <div className="flex items-center space-x-1">
                        <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                        <span className="text-gray-600">New</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                        <span className="text-gray-600">Active</span>
                      </div>
                    </div>
                  </div>
                  
                  {isLoading ? (
                    <div className="h-80 flex items-center justify-center">
                      <LoadingSpinner />
                    </div>
                  ) : chartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={320}>
                      <BarChart data={chartData} margin={{ top: 10, right: 30, left: 20, bottom: 10 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                        <XAxis 
                          dataKey="date" 
                          stroke="#6b7280"
                          fontSize={12}
                          tickLine={false}
                        />
                        <YAxis 
                          stroke="#6b7280"
                          fontSize={12}
                          tickLine={false}
                          axisLine={false}
                        />
                        <Tooltip 
                          contentStyle={{
                            backgroundColor: '#ffffff',
                            border: '1px solid #e5e7eb',
                            borderRadius: '12px',
                            color: '#374151',
                            boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)'
                          }}
                        />
                        <Bar 
                          dataKey="newJobs" 
                          fill="#10b981" 
                          radius={[6, 6, 0, 0]}
                          animationDuration={2000}
                        />
                        <Bar 
                          dataKey="activeJobs" 
                          fill="#8b5cf6" 
                          radius={[6, 6, 0, 0]}
                          animationDuration={2000}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-80 flex items-center justify-center">
                      <div className="text-center">
                        <BarChart3 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-500">No data available</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Additional Analytics */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
              {/* Job Sources Distribution */}
              <div className="card animate-scaleIn" style={{ animationDelay: '0.8s' }}>
                <div className="p-6">
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="w-10 h-10 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                      <PieChart className="w-5 h-5 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900">Job Sources</h3>
                  </div>
                  
                  <ResponsiveContainer width="100%" height={250}>
                    <RechartsPieChart>
                      <Pie
                        data={sourceData}
                        cx="50%"
                        cy="50%"
                        innerRadius={40}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                        animationDuration={2000}
                      >
                        {sourceData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{
                          backgroundColor: '#ffffff',
                          border: '1px solid #e5e7eb',
                          borderRadius: '12px',
                          color: '#374151',
                          boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)'
                        }}
                      />
                    </RechartsPieChart>
                  </ResponsiveContainer>
                  
                  <div className="mt-4 space-y-2">
                    {sourceData.map((source, index) => (
                      <div key={source.name} className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: source.color }}></div>
                          <span className="text-sm text-gray-600">{source.name}</span>
                        </div>
                        <span className="text-sm font-semibold text-gray-900">{source.value}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Top Skills Demand */}
              <div className="card animate-scaleIn" style={{ animationDelay: '0.9s' }}>
                <div className="p-6">
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg">
                      <Target className="w-5 h-5 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900">Top Skills</h3>
                  </div>
                  
                  <div className="space-y-4">
                    {topSkills.map((skill, index) => (
                      <div key={skill.skill} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white text-sm font-bold">
                            {index + 1}
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900">{skill.skill}</p>
                            <p className="text-sm text-gray-600">{skill.demand}% demand</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-sm font-semibold text-green-600">{skill.growth}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Market Insights */}
              <div className="card animate-scaleIn" style={{ animationDelay: '1.0s' }}>
                <div className="p-6">
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="w-10 h-10 bg-gradient-to-r from-teal-500 to-cyan-600 rounded-xl flex items-center justify-center shadow-lg">
                      <TrendingUp className="w-5 h-5 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900">Market Insights</h3>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="p-4 bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl">
                      <div className="flex items-center space-x-2 mb-2">
                        <TrendingUp className="w-5 h-5 text-blue-600" />
                        <span className="font-semibold text-blue-900">Growing Demand</span>
                      </div>
                      <p className="text-sm text-blue-700">Software engineering roles are in high demand with 15% growth this quarter</p>
                    </div>
                    
                    <div className="p-4 bg-gradient-to-r from-green-50 to-green-100 rounded-xl">
                      <div className="flex items-center space-x-2 mb-2">
                        <MapPin className="w-5 h-5 text-green-600" />
                        <span className="font-semibold text-green-900">Remote First</span>
                      </div>
                      <p className="text-sm text-green-700">78% of companies now offer remote work options</p>
                    </div>
                    
                    <div className="p-4 bg-gradient-to-r from-purple-50 to-purple-100 rounded-xl">
                      <div className="flex items-center space-x-2 mb-2">
                        <Globe className="w-5 h-5 text-purple-600" />
                        <span className="font-semibold text-purple-900">Global Reach</span>
                      </div>
                      <p className="text-sm text-purple-700">Jobs available across 45+ countries worldwide</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : (
          /* Insights View */
          <div className="space-y-8">
            <div className="card animate-fadeIn">
              <div className="p-8">
                <h2 className="text-3xl font-bold text-gray-900 mb-6">Market Intelligence Report</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <h3 className="text-xl font-semibold text-gray-800 mb-4">Key Findings</h3>
                    <ul className="space-y-3">
                      <li className="flex items-start space-x-3">
                        <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                        <span className="text-gray-700">Software engineering roles show 15% growth quarter-over-quarter</span>
                      </li>
                      <li className="flex items-start space-x-3">
                        <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                        <span className="text-gray-700">Remote work adoption increased by 23% in the last 6 months</span>
                      </li>
                      <li className="flex items-start space-x-3">
                        <div className="w-2 h-2 bg-purple-500 rounded-full mt-2"></div>
                        <span className="text-gray-700">AI/ML positions are the fastest growing category at 28%</span>
                      </li>
                    </ul>
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-gray-800 mb-4">Trending Skills</h3>
                    <div className="space-y-2">
                      {topSkills.slice(0, 3).map((skill, index) => (
                        <div key={skill.skill} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <span className="font-medium text-gray-900">{skill.skill}</span>
                          <span className="text-sm font-semibold text-green-600">{skill.growth}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Call to Action */}
        <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 rounded-3xl p-8 text-center text-white shadow-strong animate-fadeIn">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl font-bold mb-4">Ready to Explore More Insights?</h2>
            <p className="text-xl mb-8 opacity-90">
              Dive deeper into market trends and discover opportunities that match your skills
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button className="btn-success text-lg px-8 py-4">
                <Target className="w-5 h-5 mr-2 inline" />
                Browse Jobs
              </button>
              <button className="btn-secondary text-lg px-8 py-4">
                <Download className="w-5 h-5 mr-2 inline" />
                Download Report
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 