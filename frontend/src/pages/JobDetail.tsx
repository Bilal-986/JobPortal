import { useParams, Link } from 'react-router-dom';
import { useGetJobQuery } from '../store/api';
import { Calendar, MapPin, Building, ExternalLink, DollarSign, ArrowLeft } from 'lucide-react';

export default function JobDetail() {
  const { id } = useParams<{ id: string }>();
  const { data: job, isLoading, error } = useGetJobQuery(parseInt(id!));

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatSalary = (salary: any) => {
    if (!salary) return null;
    
    const { min, max, currency } = salary;
    if (min && max) {
      return `${currency} ${min.toLocaleString()} - ${max.toLocaleString()}`;
    } else if (min) {
      return `${currency} ${min.toLocaleString()}+`;
    } else if (max) {
      return `${currency} Up to ${max.toLocaleString()}`;
    }
    return null;
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
        </div>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600 mb-4">Error loading job details.</p>
        <Link
          to="/jobs"
          className="text-blue-600 hover:text-blue-800 underline"
        >
          Back to jobs
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <Link
        to="/jobs"
        className="inline-flex items-center text-blue-600 hover:text-blue-800"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to jobs
      </Link>

      {/* Job Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {job.title}
            </h1>
            <div className="flex items-center text-lg text-gray-600 mb-2">
              <Building className="h-5 w-5 mr-2" />
              {job.company}
            </div>
            {job.location && (
              <div className="flex items-center text-gray-600 mb-2">
                <MapPin className="h-5 w-5 mr-2" />
                {job.location}
              </div>
            )}
          </div>
          <a
            href={job.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <ExternalLink className="h-4 w-4 mr-2" />
            Apply Now
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {job.salary && (
            <div className="flex items-center text-green-600">
              <DollarSign className="h-5 w-5 mr-2" />
              <span className="font-medium">{formatSalary(job.salary)}</span>
            </div>
          )}
          
          <div className="flex items-center text-gray-600">
            <Calendar className="h-5 w-5 mr-2" />
            <span>Posted {formatDate(job.posted_at)}</span>
          </div>

          <div className="flex items-center text-gray-600">
            <span className="font-medium">Source: {job.source}</span>
          </div>
        </div>

        {/* Job Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {job.experience_level && (
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-1">Experience Level</h3>
              <p className="text-gray-900">{job.experience_level}</p>
            </div>
          )}
          
          {job.employment_type && (
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-1">Employment Type</h3>
              <p className="text-gray-900">{job.employment_type}</p>
            </div>
          )}
        </div>
      </div>

      {/* Skills */}
      {job.skills && job.skills.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Required Skills</h2>
          <div className="flex flex-wrap gap-2">
            {job.skills.map((skill: any) => (
              <span
                key={skill.skill.name}
                className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
              >
                {skill.skill.name}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Job Description */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Job Description</h2>
        <div className="prose max-w-none">
          <div 
            className="text-gray-700 leading-relaxed whitespace-pre-wrap"
            dangerouslySetInnerHTML={{ __html: job.description }}
          />
        </div>
      </div>

      {/* Apply Button */}
      <div className="bg-white rounded-lg shadow p-6 text-center">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Interested in this position?
        </h3>
        <a
          href={job.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-lg font-medium"
        >
          <ExternalLink className="h-5 w-5 mr-2" />
          Apply on {job.source}
        </a>
      </div>
    </div>
  );
} 