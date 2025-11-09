import apiClient from '@/lib/api-client';
import {
  Job,
  PaginatedResponse,
  CreateJobRequest,
  UpdateJobStatusRequest,
  JobFilters,
} from '@/types/job.types';

/**
 * Fetch paginated list of jobs with optional filters
 */
export const fetchJobs = async (
  filters: JobFilters = {}
): Promise<PaginatedResponse<Job>> => {
  const params = new URLSearchParams();
  
  if (filters.name) {
    params.append('name', filters.name);
  }
  if (filters.status) {
    params.append('status', filters.status);
  }
  if (filters.created_after) {
    params.append('created_after', filters.created_after);
  }
  if (filters.created_before) {
    params.append('created_before', filters.created_before);
  }
  if (filters.page) {
    params.append('page', filters.page.toString());
  }
  if (filters.page_size) {
    params.append('page_size', filters.page_size.toString());
  }
  if (filters.ordering) {
    params.append('ordering', filters.ordering);
  }
  
  const response = await apiClient.get<PaginatedResponse<Job>>('/jobs/', {
    params,
  });
  
  return response.data;
};

/**
 * Fetch a single job by ID with full status history
 */
export const fetchJobById = async (id: number): Promise<Job> => {
  const response = await apiClient.get<Job>(`/jobs/${id}/`);
  return response.data;
};

/**
 * Create a new job
 */
export const createJob = async (data: CreateJobRequest): Promise<Job> => {
  const response = await apiClient.post<Job>('/jobs/', data);
  return response.data;
};

/**
 * Update job status
 */
export const updateJobStatus = async (
  id: number,
  data: UpdateJobStatusRequest
): Promise<Job> => {
  const response = await apiClient.patch<Job>(`/jobs/${id}/`, data);
  return response.data;
};

/**
 * Delete a job
 */
export const deleteJob = async (id: number): Promise<void> => {
  await apiClient.delete(`/jobs/${id}/`);
};
