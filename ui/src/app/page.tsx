'use client';

import React, { useEffect, useState, lazy, Suspense } from 'react';
import {
  Container,
  Typography,
  Box,
  CircularProgress,
} from '@mui/material';
import { JobsProvider, useJobsContext } from '@/context/JobsContext';
import { JobFilters } from '@/types/job.types';

// Lazy load components
const JobForm = lazy(() =>
  import('@/components/JobForm').then((module) => ({ default: module.JobForm }))
);
const FilterBar = lazy(() =>
  import('@/components/FilterBar').then((module) => ({ default: module.FilterBar }))
);
const JobsTable = lazy(() =>
  import('@/components/JobsTable').then((module) => ({ default: module.JobsTable }))
);

// Loading fallback component
const LoadingFallback = () => (
  <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
    <CircularProgress />
  </Box>
);

const DashboardContent: React.FC = () => {
  const {
    jobs,
    loading,
    error,
    totalCount,
    currentPage,
    pageSize,
    loadJobs,
    setPageSize,
  } = useJobsContext();

  const [filters, setFilters] = useState<JobFilters>({});
  const [resetFilterTrigger, setResetFilterTrigger] = useState<number>(0);
  const [orderBy, setOrderBy] = useState<'name' | 'status' | 'created_at'>('created_at');
  const [orderDirection, setOrderDirection] = useState<'asc' | 'desc'>('desc');

  // Initial load
  useEffect(() => {
    loadJobs({ page: 1, page_size: pageSize, ordering: '-created_at' });
  }, [loadJobs, pageSize]);

  // Reset filters function
  const resetFilters = () => {
    setFilters({});
    setResetFilterTrigger(prev => prev + 1);
    setOrderBy('created_at');
    setOrderDirection('desc');
    loadJobs({ page: 1, page_size: pageSize, ordering: '-created_at' });
  };

  // Handle filter changes - all filtering done by backend API
  const handleFilterChange = (newFilters: {
    name?: string;
    status?: string;
    created_after?: string;
    created_before?: string;
  }) => {
    // Send ALL filters to backend API (including status)
    const ordering = orderDirection === 'desc' ? `-${orderBy}` : orderBy;
    const updatedFilters: JobFilters = {
      name: newFilters.name,
      status: newFilters.status,
      created_after: newFilters.created_after,
      created_before: newFilters.created_before,
      page: 1,
      page_size: pageSize,
      ordering,
    };
    setFilters(updatedFilters);
    
    // Reload data from API with filters
    loadJobs(updatedFilters);
  };

  // Handle page change
  const handlePageChange = (newPage: number) => {
    const ordering = orderDirection === 'desc' ? `-${orderBy}` : orderBy;
    const updatedFilters: JobFilters = {
      ...filters,
      page: newPage,
      page_size: pageSize,
      ordering,
    };
    loadJobs(updatedFilters);
  };

  // Handle rows per page change
  const handleRowsPerPageChange = (newRowsPerPage: number) => {
    setPageSize(newRowsPerPage);
    const ordering = orderDirection === 'desc' ? `-${orderBy}` : orderBy;
    const updatedFilters: JobFilters = {
      ...filters,
      page: 1,
      page_size: newRowsPerPage,
      ordering,
    };
    loadJobs(updatedFilters);
  };

  // Handle sort change
  const handleSortChange = (field: 'name' | 'status' | 'created_at') => {
    let newDirection: 'asc' | 'desc' = 'asc';
    
    // Toggle direction if clicking the same field
    if (field === orderBy) {
      newDirection = orderDirection === 'asc' ? 'desc' : 'asc';
    } else {
      // Default to descending for created_at, ascending for others
      newDirection = field === 'created_at' ? 'desc' : 'asc';
    }
    
    setOrderBy(field);
    setOrderDirection(newDirection);
    
    const ordering = newDirection === 'desc' ? `-${field}` : field;
    const updatedFilters: JobFilters = {
      ...filters,
      page: 1,
      page_size: pageSize,
      ordering,
    };
    
    loadJobs(updatedFilters);
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }} role="main" aria-label="Job management dashboard">
      <Typography variant="h3" component="h1" gutterBottom sx={{ mb: 4 }}>
        Job Management Dashboard
      </Typography>

      <Suspense fallback={<LoadingFallback />}>
        <JobForm onJobAdded={resetFilters} />
      </Suspense>

      <Suspense fallback={<LoadingFallback />}>
        <FilterBar onFilterChange={handleFilterChange} resetTrigger={resetFilterTrigger} />
      </Suspense>

      <Suspense fallback={<LoadingFallback />}>
        <JobsTable
          jobs={jobs}
          loading={loading}
          error={error}
          totalCount={totalCount}
          page={currentPage}
          rowsPerPage={pageSize}
          orderBy={orderBy}
          orderDirection={orderDirection}
          onPageChange={handlePageChange}
          onRowsPerPageChange={handleRowsPerPageChange}
          onSortChange={handleSortChange}
        />
      </Suspense>
    </Container>
  );
};

export default function HomePage() {
  return (
    <JobsProvider>
      <DashboardContent />
    </JobsProvider>
  );
}
