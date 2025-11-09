'use client';

import React from 'react';
import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TableSortLabel,
  Box,
  Typography,
  CircularProgress,
  Alert,
} from '@mui/material';
import { format } from 'date-fns';
import { Job } from '@/types/job.types';
import { StatusSelector } from './StatusSelector';
import { DeleteButton } from './DeleteButton';
import { HistoryButton } from './HistoryButton';

type SortField = 'name' | 'status' | 'created_at';
type SortDirection = 'asc' | 'desc';

interface JobsTableProps {
  jobs: Job[];
  loading: boolean;
  error: string | null;
  totalCount: number;
  page: number;
  rowsPerPage: number;
  orderBy?: SortField;
  orderDirection?: SortDirection;
  onPageChange: (newPage: number) => void;
  onRowsPerPageChange: (newRowsPerPage: number) => void;
  onSortChange: (field: SortField) => void;
}

export const JobsTable: React.FC<JobsTableProps> = ({
  jobs,
  loading,
  error,
  totalCount,
  page,
  rowsPerPage,
  orderBy,
  orderDirection = 'desc',
  onPageChange,
  onRowsPerPageChange,
  onSortChange,
}) => {
  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'MMM dd, yyyy HH:mm:ss');
    } catch {
      return dateString;
    }
  };

  const createSortHandler = (field: SortField) => () => {
    onSortChange(field);
  };

  if (loading && jobs.length === 0) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mb: 2 }}>
        {error}
      </Alert>
    );
  }

  if (jobs.length === 0) {
    return (
      <Paper elevation={2} sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="body1" color="text.secondary">
          No jobs found. Create your first job above.
        </Typography>
      </Paper>
    );
  }

  return (
    <Paper elevation={2} aria-label="Jobs table">
      <TableContainer>
        <Table aria-label="Jobs list">
          <TableHead>
            <TableRow sx={{ backgroundColor: 'primary.main' }}>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>
                ID
              </TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>
                <TableSortLabel
                  active={orderBy === 'name'}
                  direction={orderBy === 'name' ? orderDirection : 'asc'}
                  onClick={createSortHandler('name')}
                  aria-label="Sort by job name"
                  sx={{
                    color: 'white !important',
                    '&:hover': { color: 'white !important' },
                    '&.Mui-active': { color: 'white !important' },
                    '& .MuiTableSortLabel-icon': { color: 'white !important' },
                  }}
                >
                  Name
                </TableSortLabel>
              </TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>
                <TableSortLabel
                  active={orderBy === 'created_at'}
                  direction={orderBy === 'created_at' ? orderDirection : 'asc'}
                  onClick={createSortHandler('created_at')}
                  aria-label="Sort by creation date"
                  sx={{
                    color: 'white !important',
                    '&:hover': { color: 'white !important' },
                    '&.Mui-active': { color: 'white !important' },
                    '& .MuiTableSortLabel-icon': { color: 'white !important' },
                  }}
                >
                  Created At
                </TableSortLabel>
              </TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>
                <TableSortLabel
                  active={orderBy === 'status'}
                  direction={orderBy === 'status' ? orderDirection : 'asc'}
                  onClick={createSortHandler('status')}
                  aria-label="Sort by status"
                  sx={{
                    color: 'white !important',
                    '&:hover': { color: 'white !important' },
                    '&.Mui-active': { color: 'white !important' },
                    '& .MuiTableSortLabel-icon': { color: 'white !important' },
                  }}
                >
                  Status
                </TableSortLabel>
              </TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }} align="center">
                History
              </TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }} align="center">
                Actions
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {jobs.map((job) => (
              <TableRow
                key={job.id}
                sx={{
                  '&:hover': { backgroundColor: 'action.hover' },
                }}
              >
                <TableCell>{job.id}</TableCell>
                <TableCell>
                  <Typography variant="body2" fontWeight="medium">
                    {job.name}
                  </Typography>
                </TableCell>
                <TableCell>{formatDate(job.created_at)}</TableCell>
                <TableCell>
                  <StatusSelector
                    jobId={job.id}
                    currentStatus={job.current_status}
                  />
                </TableCell>
                <TableCell align="center">
                  <HistoryButton jobId={job.id} jobName={job.name} />
                </TableCell>
                <TableCell align="center">
                  <DeleteButton jobId={job.id} jobName={job.name} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      
      <TablePagination
        component="div"
        count={totalCount}
        page={page - 1}
        onPageChange={(_, newPage) => onPageChange(newPage + 1)}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={(e) => onRowsPerPageChange(parseInt(e.target.value, 10))}
        rowsPerPageOptions={[5, 10, 25, 50]}
        aria-label="Jobs table pagination"
        labelRowsPerPage="Jobs per page:"
      />
    </Paper>
  );
};
