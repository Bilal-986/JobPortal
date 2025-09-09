import React, { useState, useEffect } from 'react';
import { 
  DollarSign, TrendingUp, Building, MapPin, Target, 
  BarChart3, PieChart, LineChart, Filter, Download, 
  RefreshCw, Users, Globe, Award, Zap, ArrowUpRight 
} from 'lucide-react';
import { 
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, 
  XAxis, YAxis, CartesianGrid, Tooltip, PieChart as RechartsPieChart, 
  Pie, Cell, LineChart as RechartsLineChart, Line, ComposedChart, 
  Scatter, ScatterChart, ZAxis 
} from 'recharts';
import LoadingSpinner from '../components/LoadingSpinner';

interface SalaryAnalytics {
  summary: {
    total_jobs_with_salary: number;
    average_salary_range: {
      min: number;
      max: number;
    };
    salary_range: {
      min: number;
      max: number;
    };
  };
  experience_level_analysis: Array<{
    experience_level: string;
    avg_min: number;
    avg_max: number;
    count: number;
  }>;
  top_paying_companies: Array<{
    company__name: string;
    avg_salary: number;
    count: number;
  }>;
  salary_distribution: Array<{
    range: string;
    count: number;
    percentage: number;
  }>;
  daily_salary_trends: Array<{
    day: string;
    avg_salary: number;
    count: number;
  }>;
  skills_salary_analysis: Array<{
    skills__name: string;
    avg_salary: number;
    count: number;
  }>;
  remote_vs_onsite: Array<{
    location__is_remote: boolean;
    avg_salary: number;
    count: number;
  }>;
  currency_breakdown: Array<{
    currency: string;
    count: number;
  }>;
}

export default function SalaryAnalytics() {
  const [data, setData] = useState<SalaryAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState({
    experience_level: '',
    location: '',
    skills: [] as string[]
  });

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.experience_level) params.append('experience_level', filters.experience_level);
      if (filters.location) params.append('location', filters.location);
      filters.skills.forEach(skill => params.append('skills', skill));

      const response = await fetch(`http://localhost:8001/api/salary-analytics/?${params}`);
      if (!response.ok) throw new Error('Failed to fetch salary data');
      
      const result = await response.json();
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [filters]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#84CC16', '#F97316'];

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Oops! Something went wrong</h2>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 text-white py-12">
        <div className="container-modern">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl mb-6 shadow-strong animate-float">
              <DollarSign className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4 text-shadow">
              Salary Analytics & Insights
            </h1>
            <p className="text-xl opacity-90 max-w-3xl mx-auto">
              Comprehensive salary analysis, market trends, and compensation insights
            </p>
            <div className="flex items-center justify-center mt-6 space-x-4">
              <div className="flex items-center space-x-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium">Live Data</span>
              </div>
              <div className="flex items-center space-x-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full">
                <TrendingUp className="w-4 h-4" />
                <span className="text-sm font-medium">Real-time Updates</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container-modern py-8">
        {/* Filters */}
        <div className="card-glass p-6 mb-8 animate-slideInUp">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg">
                <Filter className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">Salary Filters</h2>
            </div>
            <button 
              onClick={fetchData}
              className="btn-secondary text-sm px-4 py-2 flex items-center space-x-2"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Refresh</span>
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="form-label">Experience Level</label>
              <select
                value={filters.experience_level}
                onChange={(e) => setFilters(prev => ({ ...prev, experience_level: e.target.value }))}
                className="select"
              >
                <option value="">All Levels</option>
                <option value="entry">Entry Level</option>
                <option value="junior">Junior</option>
                <option value="mid">Mid Level</option>
                <option value="senior">Senior</option>
                <option value="lead">Lead</option>
                <option value="executive">Executive</option>
              </select>
            </div>

            <div>
              <label className="form-label">Location</label>
              <input
                type="text"
                placeholder="Enter location..."
                value={filters.location}
                onChange={(e) => setFilters(prev => ({ ...prev, location: e.target.value }))}
                className="input"
              />
            </div>

            <div>
              <label className="form-label">Skills</label>
              <input
                type="text"
                placeholder="Enter skills (comma separated)..."
                value={filters.skills.join(', ')}
                onChange={(e) => setFilters(prev => ({ 
                  ...prev, 
                  skills: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
                }))}
                className="input"
              />
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <LoadingSpinner />
          </div>
        ) : data ? (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="card animate-slideInUp" style={{ animationDelay: '0.1s' }}>
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg">
                      <DollarSign className="w-6 h-6 text-white" />
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-medium text-green-600">+12%</span>
                    </div>
                  </div>
                  <div className="mb-2">
                    <h3 className="text-2xl font-bold text-gray-900">
                      {formatCurrency(data.summary.average_salary_range.min)}
                    </h3>
                    <p className="text-gray-600 text-sm">Average Min Salary</p>
                  </div>
                  <h4 className="text-lg font-semibold text-gray-800">Market Baseline</h4>
                </div>
              </div>

              <div className="card animate-slideInUp" style={{ animationDelay: '0.2s' }}>
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                      <TrendingUp className="w-6 h-6 text-white" />
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-medium text-green-600">+8%</span>
                    </div>
                  </div>
                  <div className="mb-2">
                    <h3 className="text-2xl font-bold text-gray-900">
                      {formatCurrency(data.summary.average_salary_range.max)}
                    </h3>
                    <p className="text-gray-600 text-sm">Average Max Salary</p>
                  </div>
                  <h4 className="text-lg font-semibold text-gray-800">Growth Potential</h4>
                </div>
              </div>

              <div className="card animate-slideInUp" style={{ animationDelay: '0.3s' }}>
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg">
                      <Users className="w-6 h-6 text-white" />
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-medium text-green-600">+15%</span>
                    </div>
                  </div>
                  <div className="mb-2">
                    <h3 className="text-2xl font-bold text-gray-900">
                      {data.summary.total_jobs_with_salary.toLocaleString()}
                    </h3>
                    <p className="text-gray-600 text-sm">Jobs with Salary Data</p>
                  </div>
                  <h4 className="text-lg font-semibold text-gray-800">Data Coverage</h4>
                </div>
              </div>

              <div className="card animate-slideInUp" style={{ animationDelay: '0.4s' }}>
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-600 rounded-xl flex items-center justify-center shadow-lg">
                      <Award className="w-6 h-6 text-white" />
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-medium text-green-600">+20%</span>
                    </div>
                  </div>
                  <div className="mb-2">
                    <h3 className="text-2xl font-bold text-gray-900">
                      {formatCurrency(data.summary.salary_range.max)}
                    </h3>
                    <p className="text-gray-600 text-sm">Highest Salary</p>
                  </div>
                  <h4 className="text-lg font-semibold text-gray-800">Peak Earnings</h4>
                </div>
              </div>
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
              {/* Experience Level vs Salary */}
              <div className="card animate-scaleIn" style={{ animationDelay: '0.5s' }}>
                <div className="p-6">
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-cyan-600 rounded-xl flex items-center justify-center shadow-lg">
                      <BarChart3 className="w-5 h-5 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900">Experience vs Salary</h3>
                  </div>
                  
                  <ResponsiveContainer width="100%" height={300}>
                    <ComposedChart data={data.experience_level_analysis}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis 
                        dataKey="experience_level" 
                        stroke="#6b7280"
                        fontSize={12}
                        tickLine={false}
                      />
                      <YAxis 
                        stroke="#6b7280"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(value) => `$${(value / 1000).toFixed(0)}K`}
                      />
                      <Tooltip 
                        contentStyle={{
                          backgroundColor: '#ffffff',
                          border: '1px solid #e5e7eb',
                          borderRadius: '12px',
                          color: '#374151',
                          boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)'
                        }}
                        formatter={(value: number) => [formatCurrency(value), 'Salary']}
                      />
                      <Bar 
                        dataKey="avg_min" 
                        fill="#3B82F6" 
                        radius={[4, 4, 0, 0]}
                        name="Min Salary"
                      />
                      <Bar 
                        dataKey="avg_max" 
                        fill="#10B981" 
                        radius={[4, 4, 0, 0]}
                        name="Max Salary"
                      />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Salary Distribution */}
              <div className="card animate-scaleIn" style={{ animationDelay: '0.6s' }}>
                <div className="p-6">
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg">
                      <PieChart className="w-5 h-5 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900">Salary Distribution</h3>
                  </div>
                  
                  <ResponsiveContainer width="100%" height={300}>
                    <RechartsPieChart>
                      <Pie
                        data={data.salary_distribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={40}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="count"
                        animationDuration={2000}
                      >
                        {data.salary_distribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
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
                    {data.salary_distribution.map((item, index) => (
                      <div key={item.range} className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                          <span className="text-sm text-gray-600">{item.range}</span>
                        </div>
                        <span className="text-sm font-semibold text-gray-900">{item.count} jobs</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Additional Analytics */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
              {/* Top Paying Companies */}
              <div className="card animate-scaleIn" style={{ animationDelay: '0.7s' }}>
                <div className="p-6">
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-600 rounded-xl flex items-center justify-center shadow-lg">
                      <Building className="w-5 h-5 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900">Top Paying Companies</h3>
                  </div>
                  
                  <div className="space-y-4">
                    {data.top_paying_companies.map((company, index) => (
                      <div key={company.company__name} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-600 rounded-lg flex items-center justify-center text-white text-sm font-bold">
                            {index + 1}
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900">{company.company__name}</p>
                            <p className="text-sm text-gray-600">{company.count} jobs</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-lg font-bold text-green-600">
                            {formatCurrency(company.avg_salary)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Skills vs Salary */}
              <div className="card animate-scaleIn" style={{ animationDelay: '0.8s' }}>
                <div className="p-6">
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg">
                      <Target className="w-5 h-5 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900">Skills vs Salary</h3>
                  </div>
                  
                  <ResponsiveContainer width="100%" height={300}>
                    <ScatterChart>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis 
                        dataKey="count" 
                        name="Job Count"
                        stroke="#6b7280"
                        fontSize={12}
                        tickLine={false}
                      />
                      <YAxis 
                        dataKey="avg_salary" 
                        name="Average Salary"
                        stroke="#6b7280"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(value) => `$${(value / 1000).toFixed(0)}K`}
                      />
                      <ZAxis dataKey="skills__name" />
                      <Tooltip 
                        contentStyle={{
                          backgroundColor: '#ffffff',
                          border: '1px solid #e5e7eb',
                          borderRadius: '12px',
                          color: '#374151',
                          boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)'
                        }}
                        formatter={(value: number, name: string) => [
                          name === 'avg_salary' ? formatCurrency(value) : value,
                          name === 'avg_salary' ? 'Salary' : 'Jobs'
                        ]}
                        labelFormatter={(label) => `Skill: ${label}`}
                      />
                      <Scatter 
                        data={data.skills_salary_analysis} 
                        fill="#3B82F6"
                        shape="circle"
                      />
                    </ScatterChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Remote vs On-site Comparison */}
            <div className="card animate-scaleIn" style={{ animationDelay: '0.9s' }}>
              <div className="p-6">
                <div className="flex items-center space-x-3 mb-6">
                  <div className="w-10 h-10 bg-gradient-to-r from-teal-500 to-cyan-600 rounded-xl flex items-center justify-center shadow-lg">
                    <Globe className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900">Remote vs On-site Salary Comparison</h3>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {data.remote_vs_onsite.map((item, index) => (
                    <div key={index} className="text-center p-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl">
                      <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                        {item.location__is_remote ? (
                          <Globe className="w-8 h-8 text-white" />
                        ) : (
                          <Building className="w-8 h-8 text-white" />
                        )}
                      </div>
                      <h4 className="text-xl font-bold text-gray-900 mb-2">
                        {item.location__is_remote ? 'Remote' : 'On-site'}
                      </h4>
                      <p className="text-3xl font-bold text-green-600 mb-2">
                        {formatCurrency(item.avg_salary)}
                      </p>
                      <p className="text-gray-600">{item.count} jobs</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
} 