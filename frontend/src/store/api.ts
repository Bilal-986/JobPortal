import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { JobPosting, Filters, DailyStats, StatsResponse, JobQuery, StatsQuery } from '../types';

export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({ baseUrl: 'http://localhost:8001/api/' }),
  tagTypes: ['Jobs', 'Stats', 'SalaryAnalytics'],
  endpoints: (builder) => ({
    getJobs: builder.query<{ count: number; next: string | null; previous: string | null; results: JobPosting[] }, JobQuery>({
      query: (params) => ({
        url: 'jobs/',
        params,
      }),
      providesTags: ['Jobs'],
    }),
    getJob: builder.query<JobPosting, number>({
      query: (id) => `jobs/${id}/`,
      providesTags: (result, error, id) => [{ type: 'Jobs', id }],
    }),
    getFilters: builder.query<Filters, void>({
      query: () => 'jobs/filters/',
    }),
    getDailyStats: builder.query<StatsResponse, StatsQuery>({
      query: (params) => ({
        url: 'jobs/stats/',
        params,
      }),
      providesTags: ['Stats'],
    }),
    getSalaryAnalytics: builder.query<any, any>({
      query: (params) => ({
        url: 'salary-analytics/',
        params,
      }),
      providesTags: ['SalaryAnalytics'],
    }),
    searchJobs: builder.query<{ count: number; next: string | null; previous: string | null; results: JobPosting[] }, JobQuery>({
      query: (params) => ({
        url: 'jobs/search/',
        params,
      }),
      providesTags: ['Jobs'],
    }),
  }),
});

export const {
  useGetJobsQuery,
  useGetJobQuery,
  useGetFiltersQuery,
  useGetDailyStatsQuery,
  useGetSalaryAnalyticsQuery,
  useSearchJobsQuery,
} = api; 