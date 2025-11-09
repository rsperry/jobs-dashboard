import { useState, useCallback } from 'react';
import {
  fetchJobs,
  createJob,
  updateJobStatus,
  deleteJob,
} from '@/services/job.service';
import {
  Job,
  JobFilters,
  CreateJobRequest,
  UpdateJobStatusRequest,
} from '@/types/job.types';
import { getErrorMessage } from '@/lib/api-client';

interface UseJobsResult {
  jobs: Job[];
  loading: boolean;
  error: string | null;
  totalCount: number;
  hasNext: boolean;
  hasPrevious: boolean;
  currentPage: number;
  pageSize: number;
  currentFilters: JobFilters;
  loadJobs: (filters?: JobFilters) => Promise<void>;
  addJob: (data: CreateJobRequest) => Promise<Job>;
  updateStatus: (id: number, data: UpdateJobStatusRequest) => Promise<Job>;
  removeJob: (id: number) => Promise<void>;
  setPageSize: (size: number) => void;
}

export const useJobs = (): UseJobsResult => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [hasNext, setHasNext] = useState<boolean>(false);
  const [hasPrevious, setHasPrevious] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [currentFilters, setCurrentFilters] = useState<JobFilters>({});

  const loadJobs = useCallback(async (filters: JobFilters = {}) => {
    setLoading(true);
    setError(null);
    
    try {
      const filtersToApply = {
        ...filters,
        page_size: filters.page_size || pageSize,
      };
      
      const response = await fetchJobs(filtersToApply);
      
      setJobs(response.results);
      setTotalCount(response.count);
      setHasNext(response.next !== null);
      setHasPrevious(response.previous !== null);
      setCurrentPage(filters.page || 1);
      setCurrentFilters(filtersToApply);
    } catch (err) {
      const message = getErrorMessage(err);
      setError(message);
      console.error('Failed to load jobs:', err);
    } finally {
      setLoading(false);
    }
  }, [pageSize]);

  const addJob = useCallback(async (data: CreateJobRequest): Promise<Job> => {
    setLoading(true);
    setError(null);
    
    try {
      const newJob = await createJob(data);
      setJobs((prev) => [newJob, ...prev]);
      setTotalCount((prev) => prev + 1);
      return newJob;
    } catch (err) {
      const message = getErrorMessage(err);
      setError(message);
      console.error('Failed to create job:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateStatus = useCallback(
    async (id: number, data: UpdateJobStatusRequest): Promise<Job> => {
      setLoading(true);
      setError(null);
      
      try {
        const updatedJob = await updateJobStatus(id, data);
        // Reload jobs with current filters to honor any active filters
        // (e.g., if filtering by status, the job should disappear if it no longer matches)
        await loadJobs(currentFilters);
        return updatedJob;
      } catch (err) {
        const message = getErrorMessage(err);
        setError(message);
        console.error('Failed to update job status:', err);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [currentFilters, loadJobs]
  );

  const removeJob = useCallback(async (id: number): Promise<void> => {
    setLoading(true);
    setError(null);
    
    try {
      await deleteJob(id);
      setJobs((prev) => prev.filter((job) => job.id !== id));
      setTotalCount((prev) => prev - 1);
    } catch (err) {
      const message = getErrorMessage(err);
      setError(message);
      console.error('Failed to delete job:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    jobs,
    loading,
    error,
    totalCount,
    hasNext,
    hasPrevious,
    currentPage,
    pageSize,
    currentFilters,
    loadJobs,
    addJob,
    updateStatus,
    removeJob,
    setPageSize,
  };
};
