// API Types
export interface JobPosting {
  id: number;
  title: string;
  company: string;
  location: string | null;
  salary: {
    min: number | null;
    max: number | null;
    currency: string | null;
  } | null;
  experience_level: string | null;
  employment_type: string | null;
  posted_at: string;
  source: string;
  url: string;
  skills: string[];
}

export interface JobPostingDetail extends JobPosting {
  description: string;
  scraped_at: string;
}

export interface Filters {
  locations: string[];
  companies: string[];
  sources: string[];
  experience_levels: string[];
  employment_types: string[];
  skills: string[];
  countries: string[];
}

export interface DailyStats {
  date: string;
  total_jobs: number;
  new_jobs: number;
  active_jobs: number;
}

export interface StatsResponse {
  daily_stats: DailyStats[];
  summary: {
    total_jobs: number;
    today_jobs: number;
    week_jobs: number;
    total_companies: number;
    date_range: {
      start: string;
      end: string;
    };
  };
}

export interface JobQuery {
  q?: string;
  location?: string;
  company?: string;
  source?: string;
  experience_level?: string;
  employment_type?: string;
  min_salary?: number;
  max_salary?: number;
  currency?: string;
  date_from?: string;
  date_to?: string;
  ordering?: string;
  page?: number;
  page_size?: number;
}

export interface StatsQuery {
  role_key?: string;
  city?: string;
  country?: string;
  days?: number;
}

// WebSocket Types
export interface WebSocketMessage {
  type: string;
  [key: string]: any;
}

export interface JobCreatedMessage extends WebSocketMessage {
  type: 'job.created';
  job: JobPosting;
}

export interface StatsUpdatedMessage extends WebSocketMessage {
  type: 'stats.updated';
  stats: StatsResponse;
}

// Component Props
export interface JobCardProps {
  job: JobPosting;
  onClick?: () => void;
}

export interface FiltersPanelProps {
  filters: JobQuery;
  onFiltersChange: (filters: JobQuery) => void;
  availableFilters: Filters;
}

export interface TrendChartProps {
  data: DailyStats[];
  title?: string;
}

export interface StatTilesProps {
  stats: {
    total_jobs: number;
    today_jobs: number;
    week_jobs: number;
  };
} 