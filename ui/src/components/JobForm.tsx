'use client';

import React, { useState } from 'react';
import {
  Box,
  TextField,
  Button,
  Paper,
  Typography,
  Alert,
} from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';
import { useJobsContext } from '@/context/JobsContext';

interface JobFormProps {
  onJobAdded?: () => void;
}

export const JobForm: React.FC<JobFormProps> = ({ onJobAdded }) => {
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const { addJob, loadJobs } = useJobsContext();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    // Client-side validation
    if (!name.trim()) {
      setError('Job name cannot be empty');
      return;
    }

    try {
      await addJob({ name: name.trim() });
      setName('');
      setSuccess(true);
      
      // Refresh the jobs list
      await loadJobs();
      
      // Call onJobAdded callback to reset filters
      if (onJobAdded) {
        onJobAdded();
      }
      
      // Hide success message after 3 seconds
      setTimeout(() => setSuccess(false), 3000);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (err) {
      setError('Failed to create job. Please try again.');
    }
  };

  return (
    <Paper elevation={2} sx={{ p: 3, mb: 3 }} aria-label="Create new job form">
      <Typography variant="h6" gutterBottom>
        Create New Job
      </Typography>
      <Box component="form" onSubmit={handleSubmit} noValidate aria-label="Job creation form">
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
          <TextField
            label="Job Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            fullWidth
            required
            error={!!error && !name.trim()}
            helperText={error && !name.trim() ? error : ''}
            size="small"
            inputProps={{
              'aria-label': 'Job name input',
            }}
          />
          
          <Button
            type="submit"
            variant="contained"
            startIcon={<AddIcon />}
            sx={{ minWidth: 120, height: 40 }}
            aria-label="Add new job"
          >
            Add Job
          </Button>
        </Box>
        
        {success && (
          <Alert severity="success" sx={{ mt: 2 }}>
            Job created successfully!
          </Alert>
        )}
        
        {error && name.trim() && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
      </Box>
    </Paper>
  );
};
