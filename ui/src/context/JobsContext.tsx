'use client';

import React, { createContext, useContext, ReactNode } from 'react';
import { useJobs } from '@/hooks/useJobs';
import { Job, JobFilters, CreateJobRequest, UpdateJobStatusRequest } from '@/types/job.types';

interface JobsContextType {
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

const JobsContext = createContext<JobsContextType | undefined>(undefined);

interface JobsProviderProps {
  children: ReactNode;
}

export const JobsProvider: React.FC<JobsProviderProps> = ({ children }) => {
  const jobsState = useJobs();

  return (
    <JobsContext.Provider value={jobsState}>
      {children}
    </JobsContext.Provider>
  );
};

export const useJobsContext = (): JobsContextType => {
  const context = useContext(JobsContext);
  
  if (!context) {
    throw new Error('useJobsContext must be used within a JobsProvider');
  }
  
  return context;
};
