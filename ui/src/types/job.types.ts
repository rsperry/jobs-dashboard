// Job Status Types
export type JobStatus = 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED';

// Job Status Entry
export interface JobStatusEntry {
  id: number;
  job_id: number;
  status_type: JobStatus;
  timestamp: string;
}

// Job Object
export interface Job {
  id: number;
  name: string;
  created_at: string;
  updated_at: string;
  current_status: JobStatus;
  statuses?: JobStatusEntry[];
}

// Paginated Response
export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

// API Request Types
export interface CreateJobRequest {
  name: string;
}

export interface UpdateJobStatusRequest {
  status_type: JobStatus;
}

// Filter Parameters
export interface JobFilters {
  name?: string;
  status?: string; // Comma-separated list of statuses
  created_after?: string;
  created_before?: string;
  page?: number;
  page_size?: number;
  ordering?: string;
}

// API Error Response
export interface ApiError {
  detail?: string;
  [key: string]: string[] | string | undefined;
}
