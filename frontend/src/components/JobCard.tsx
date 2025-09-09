import React from 'react';
import { MapPin, Clock, Building, ExternalLink, Sparkles, Star, TrendingUp } from 'lucide-react';
import { cn } from '../utils/cn';

import { JobPosting } from '../types';

interface JobCardProps {
  job: JobPosting;
}

export default function JobCard({ job }: JobCardProps) {
  const getSourceColor = (source: string) => {
    if (!source) return 'from-gray-500 to-gray-600';
    
    switch (source.toLowerCase()) {
      case 'linkedin':
        return 'from-blue-500 to-blue-600';
      case 'indeed':
        return 'from-purple-500 to-purple-600';
      case 'glassdoor':
        return 'from-green-500 to-green-600';
      case 'remotive':
        return 'from-orange-500 to-orange-600';
      default:
        return 'from-gray-500 to-gray-600';
    }
  };

  const getExperienceColor = (level: string) => {
    if (!level) return 'bg-gradient-to-r from-gray-500 to-gray-600';
    
    switch (level.toLowerCase()) {
      case 'senior':
        return 'bg-gradient-to-r from-purple-500 to-pink-500';
      case 'mid':
        return 'bg-gradient-to-r from-blue-500 to-cyan-500';
      case 'junior':
        return 'bg-gradient-to-r from-green-500 to-emerald-500';
      default:
        return 'bg-gradient-to-r from-gray-500 to-gray-600';
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'Date not available';
    
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return 'Posted Today';
    if (diffDays === 2) return 'Posted Yesterday';
    if (diffDays <= 7) return `Posted ${diffDays - 1} days ago`;
    if (diffDays <= 30) return `Posted ${Math.floor(diffDays / 7)} weeks ago`;
    return `Posted ${Math.floor(diffDays / 30)} months ago`;
  };

  const isNewJob = () => {
    if (!job.posted_at) return false;
    
    const date = new Date(job.posted_at);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 3;
  };

  const isHotJob = () => {
    // Simulate hot jobs based on company name or other criteria
    const hotCompanies = ['Google', 'Apple', 'Microsoft', 'Meta', 'Amazon', 'Netflix'];
    return hotCompanies.some(company => 
      job.company?.toLowerCase().includes(company.toLowerCase())
    );
  };

  return (
    <div className="group relative">
      {/* New Job Badge */}
      {isNewJob() && (
        <div className="absolute -top-2 -right-2 z-10">
          <div className="bg-gradient-to-r from-green-400 to-blue-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg animate-pulse">
            <Sparkles className="w-3 h-3 inline mr-1" />
            NEW
          </div>
        </div>
      )}

      {/* Hot Job Badge */}
      {isHotJob() && (
        <div className="absolute -top-2 -left-2 z-10">
          <div className="bg-gradient-to-r from-red-500 to-orange-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg animate-glow">
            <TrendingUp className="w-3 h-3 inline mr-1" />
            HOT
          </div>
        </div>
      )}

      <div className="card group-hover:shadow-strong transition-all duration-300 ease-out transform group-hover:scale-[1.02] relative overflow-hidden">
        {/* Gradient Background Overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-purple-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        
        <div className="relative p-6">
          {/* Header */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors duration-300 line-clamp-2">
                {job.title || 'Job Title Not Available'}
              </h3>
              <div className="flex items-center space-x-2 mb-3">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center shadow-md">
                  <Building className="w-4 h-4 text-white" />
                </div>
                                     <span className="font-semibold text-gray-800">{job.company || 'Unknown Company'}</span>
                {isHotJob() && (
                  <Star className="w-4 h-4 text-yellow-500 fill-current" />
                )}
              </div>
            </div>
            
            {/* Source Badge */}
                             <div className={`px-3 py-1 rounded-full text-xs font-semibold text-white bg-gradient-to-r ${getSourceColor(job.source || 'Unknown')} shadow-md`}>
                   {job.source || 'Unknown'}
                 </div>
          </div>

          {/* Job Details */}
          <div className="space-y-3 mb-4">
            <div className="flex items-center space-x-2 text-gray-600">
              <MapPin className="w-4 h-4 text-blue-500" />
                                 <span className="text-sm">{job.location || 'Location not specified'}</span>
            </div>
            
            <div className="flex items-center space-x-2 text-gray-600">
              <Clock className="w-4 h-4 text-green-500" />
              <span className="text-sm">{formatDate(job.posted_at)}</span>
            </div>

            {job.salary && (
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 bg-gradient-to-r from-green-400 to-blue-500 rounded-full"></div>
                <span className="text-sm font-semibold text-gray-800">
                  {job.salary ? `${job.salary.min || 0} - ${job.salary.max || 0} ${job.salary.currency || 'USD'}` : 'Salary not specified'}
                </span>
              </div>
            )}

            {job.employment_type && (
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 bg-gradient-to-r from-purple-400 to-pink-500 rounded-full"></div>
                <span className="text-sm text-gray-600 capitalize">{job.employment_type.replace('-', ' ')}</span>
              </div>
            )}
          </div>

          {/* Experience Level */}
          {job.experience_level && (
            <div className="mb-4">
              <span className={cn(
                "inline-block px-3 py-1 rounded-full text-xs font-semibold text-white",
                getExperienceColor(job.experience_level)
              )}>
                {job.experience_level.toUpperCase()}
              </span>
            </div>
          )}

          {/* Action Button */}
          <div className="flex items-center justify-between">
            <a
              href={job.url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary text-sm px-4 py-2 flex items-center space-x-2 group/btn"
            >
              <span>View Job</span>
              <ExternalLink className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform duration-200" />
            </a>
            
            <div className="flex items-center space-x-1 text-gray-400">
              <div className="w-1 h-1 bg-current rounded-full"></div>
              <div className="w-1 h-1 bg-current rounded-full"></div>
              <div className="w-1 h-1 bg-current rounded-full"></div>
            </div>
          </div>
        </div>

        {/* Hover Effect Border */}
        <div className="absolute inset-0 rounded-2xl border-2 border-transparent group-hover:border-blue-200 transition-colors duration-300 pointer-events-none"></div>
      </div>
    </div>
  );
} 