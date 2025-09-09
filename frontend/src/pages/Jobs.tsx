import React, { useState, useEffect } from 'react';
import { useGetJobsQuery } from '../store/api';
import JobCard from '../components/JobCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { Search, Filter, MapPin, DollarSign, Calendar, Building, Sparkles, TrendingUp, Download, Bell } from 'lucide-react';
import SearchSuggestions from '../components/SearchSuggestions';
import JobAlerts from '../components/JobAlerts';
import ExportJobs from '../components/ExportJobs';

export default function Jobs() {
  const [filters, setFilters] = useState({
    search: '',
    location: '',
    company: '',
    source: '',
    employment_type: '',
    experience_level: '',
    min_salary: '',
    page: 1,
    page_size: 12
  });

  const [currentFilters, setCurrentFilters] = useState(filters);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showAlerts, setShowAlerts] = useState(false);
  const [showExport, setShowExport] = useState(false);

  const { data: jobsData, isLoading, error } = useGetJobsQuery(currentFilters);
  const jobs = jobsData?.results || [];
  const totalPages = Math.ceil((jobsData?.count || 0) / filters.page_size);

  const updateFilters = (newFilters: Partial<typeof filters>, resetPage = true) => {
    const updated = { ...filters, ...newFilters };
    if (resetPage) updated.page = 1;
    setFilters(updated);
    setCurrentFilters(updated);
  };

  const handlePageChange = (page: number) => {
    updateFilters({ page }, false);
  };

  const clearFilters = () => {
    const cleared = {
      search: '',
      location: '',
      company: '',
      source: '',
      employment_type: '',
      experience_level: '',
      min_salary: '',
      page: 1,
      page_size: 12
    };
    setFilters(cleared);
    setCurrentFilters(cleared);
  };

  const hasActiveFilters = Object.values(filters).some(value => 
    value !== '' && value !== 1 && value !== 12
  );

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Oops! Something went wrong</h2>
          <p className="text-gray-600">Failed to load jobs</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 text-white py-12">
        <div className="container-modern">
          <div className="text-center mb-8">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Find Your Dream Job</h1>
            <p className="text-xl opacity-90 max-w-2xl mx-auto">
              Discover thousands of opportunities from top companies worldwide
            </p>
          </div>

          {/* Search Bar */}
          <div className="max-w-4xl mx-auto relative">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search jobs, companies, or skills..."
                value={filters.search}
                onChange={(e) => updateFilters({ search: e.target.value })}
                onFocus={() => setShowSuggestions(true)}
                className="w-full pl-12 pr-4 py-4 text-lg rounded-2xl border-0 shadow-lg focus:ring-2 focus:ring-white/20 focus:outline-none bg-white/10 backdrop-blur-sm text-white placeholder-white/70"
              />
              <div className="absolute right-4 top-1/2 transform -translate-y-1/2 flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium">Live</span>
              </div>
            </div>
            
            {showSuggestions && (
              <SearchSuggestions
                onSelect={(suggestion) => {
                  updateFilters({ search: suggestion });
                  setShowSuggestions(false);
                }}
                onClose={() => setShowSuggestions(false)}
              />
            )}
          </div>
        </div>
      </div>

      <div className="container-modern py-8">
        {/* Filters and Actions */}
        <div className="flex flex-col lg:flex-row gap-6 mb-8">
          {/* Filters */}
          <div className="flex-1">
            <div className="card p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900 flex items-center">
                  <Filter className="w-5 h-5 mr-2 text-blue-600" />
                  Filters
                </h2>
                {hasActiveFilters && (
                  <button
                    onClick={clearFilters}
                    className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                  >
                    Clear all
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="text"
                      placeholder="Any location"
                      value={filters.location}
                      onChange={(e) => updateFilters({ location: e.target.value })}
                      className="input pl-10"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Company</label>
                  <div className="relative">
                    <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="text"
                      placeholder="Any company"
                      value={filters.company}
                      onChange={(e) => updateFilters({ company: e.target.value })}
                      className="input pl-10"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Source</label>
                  <select
                    value={filters.source}
                    onChange={(e) => updateFilters({ source: e.target.value })}
                    className="select"
                  >
                    <option value="">All sources</option>
                    <option value="Indeed">Indeed</option>
                    <option value="LinkedIn">LinkedIn</option>
                    <option value="Glassdoor">Glassdoor</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Min Salary</label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="number"
                      placeholder="Any salary"
                      value={filters.min_salary}
                      onChange={(e) => updateFilters({ min_salary: e.target.value })}
                      className="input pl-10"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="lg:w-80">
            <div className="card p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <button
                  onClick={() => setShowAlerts(true)}
                  className="w-full btn-secondary flex items-center justify-center space-x-2"
                >
                  <Bell className="w-4 h-4" />
                  <span>Set Job Alerts</span>
                </button>
                <button
                  onClick={() => setShowExport(true)}
                  className="w-full btn-primary flex items-center justify-center space-x-2"
                >
                  <Download className="w-4 h-4" />
                  <span>Export Jobs</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Results Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <h2 className="text-2xl font-bold text-gray-900">
              {isLoading ? 'Loading...' : `${jobsData?.count || 0} jobs found`}
            </h2>
            {hasActiveFilters && (
              <div className="flex items-center space-x-2 bg-blue-50 px-3 py-1 rounded-full">
                <Filter className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-medium text-blue-700">Filters applied</span>
              </div>
            )}
          </div>
          
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <TrendingUp className="w-4 h-4" />
            <span>Updated in real-time</span>
          </div>
        </div>

        {/* Jobs Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="card p-6">
                <div className="animate-shimmer">
                  <div className="h-4 bg-gray-200 rounded mb-4"></div>
                  <div className="h-3 bg-gray-200 rounded mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                </div>
              </div>
            ))}
          </div>
        ) : jobs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {jobs.map((job, index) => (
              <div
                key={job.id}
                className="animate-slideInUp"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <JobCard job={job} />
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No jobs found</h3>
            <p className="text-gray-600 mb-6">Try adjusting your filters or search terms</p>
            <button
              onClick={clearFilters}
              className="btn-primary"
            >
              Clear Filters
            </button>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center mt-12">
            <div className="flex items-center space-x-2">
              <button
                onClick={() => handlePageChange(currentFilters.page - 1)}
                disabled={currentFilters.page === 1}
                className="p-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
              >
                Previous
              </button>
              
              {[...Array(totalPages)].map((_, i) => {
                const page = i + 1;
                const isActive = page === currentFilters.page;
                const isNearActive = Math.abs(page - currentFilters.page) <= 1;
                
                if (isActive || isNearActive || page === 1 || page === totalPages) {
                  return (
                    <button
                      key={page}
                      onClick={() => handlePageChange(page)}
                      className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                        isActive
                          ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg'
                          : 'border border-gray-300 text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      {page}
                    </button>
                  );
                } else if (page === 2 && currentFilters.page > 3) {
                  return <span key={page} className="px-2 text-gray-500">...</span>;
                } else if (page === totalPages - 1 && currentFilters.page < totalPages - 2) {
                  return <span key={page} className="px-2 text-gray-500">...</span>;
                }
                return null;
              })}
              
              <button
                onClick={() => handlePageChange(currentFilters.page + 1)}
                disabled={currentFilters.page === totalPages}
                className="p-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <JobAlerts isOpen={showAlerts} onClose={() => setShowAlerts(false)} />
      <ExportJobs isOpen={showExport} onClose={() => setShowExport(false)} jobs={jobs} />
    </div>
  );
} 