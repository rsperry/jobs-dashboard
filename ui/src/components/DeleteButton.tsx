'use client';

import React, { useState } from 'react';
import {
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
  Tooltip,
} from '@mui/material';
import { Delete as DeleteIcon } from '@mui/icons-material';
import { useJobsContext } from '@/context/JobsContext';

interface DeleteButtonProps {
  jobId: number;
  jobName: string;
}

export const DeleteButton: React.FC<DeleteButtonProps> = ({ jobId, jobName }) => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const { removeJob, loadJobs, currentFilters } = useJobsContext();

  const handleClickOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const handleDelete = async () => {
    setLoading(true);
    try {
      await removeJob(jobId);
      setOpen(false);
      
      // Refresh the jobs list with current filters
      await loadJobs(currentFilters);
    } catch (error) {
      console.error('Failed to delete job:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Tooltip title="Delete job">
        <IconButton
          color="error"
          onClick={handleClickOpen}
          size="small"
          aria-label={`Delete job ${jobName}`}
        >
          <DeleteIcon />
        </IconButton>
      </Tooltip>

      <Dialog
        open={open}
        onClose={handleClose}
        aria-labelledby="delete-dialog-title"
        aria-describedby="delete-dialog-description"
      >
        <DialogTitle id="delete-dialog-title">
          Confirm Delete
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="delete-dialog-description">
            Are you sure you want to delete the job &quot;{jobName}&quot;? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} disabled={loading} aria-label="Cancel deletion">
            Cancel
          </Button>
          <Button
            onClick={handleDelete}
            color="error"
            variant="contained"
            disabled={loading}
            autoFocus
            aria-label="Confirm delete job"
          >
            {loading ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};
