'use client';

import React, { useState } from 'react';
import {
  FormControl,
  Select,
  MenuItem,
  SelectChangeEvent,
  CircularProgress,
} from '@mui/material';
import { JobStatus } from '@/types/job.types';
import { useJobsContext } from '@/context/JobsContext';

interface StatusSelectorProps {
  jobId: number;
  currentStatus: JobStatus;
}

const STATUS_COLORS: Record<JobStatus, string> = {
  PENDING: '#FFA500',
  RUNNING: '#2196F3',
  COMPLETED: '#4CAF50',
  FAILED: '#F44336',
};

export const StatusSelector: React.FC<StatusSelectorProps> = ({
  jobId,
  currentStatus,
}) => {
  const [loading, setLoading] = useState(false);
  const { updateStatus } = useJobsContext();

  const handleStatusChange = async (event: SelectChangeEvent<JobStatus>) => {
    const newStatus = event.target.value as JobStatus;
    
    if (newStatus === currentStatus) return;
    
    setLoading(true);
    try {
      await updateStatus(jobId, { status_type: newStatus });
    } catch (error) {
      console.error('Failed to update status:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <FormControl size="small" sx={{ minWidth: 130 }}>
      <Select
        value={currentStatus}
        onChange={handleStatusChange}
        disabled={loading}
        aria-label={`Change status for job ${jobId}, current status is ${currentStatus}`}
        sx={{
          backgroundColor: STATUS_COLORS[currentStatus],
          color: 'white',
          fontWeight: 'bold',
          '& .MuiSelect-icon': {
            color: 'white',
          },
          '&.Mui-disabled': {
            backgroundColor: STATUS_COLORS[currentStatus],
            opacity: 0.7,
          },
        }}
      >
        <MenuItem value="PENDING">PENDING</MenuItem>
        <MenuItem value="RUNNING">RUNNING</MenuItem>
        <MenuItem value="COMPLETED">COMPLETED</MenuItem>
        <MenuItem value="FAILED">FAILED</MenuItem>
      </Select>
      {loading && (
        <CircularProgress
          size={20}
          sx={{
            position: 'absolute',
            top: '50%',
            right: 30,
            marginTop: '-10px',
          }}
        />
      )}
    </FormControl>
  );
};
