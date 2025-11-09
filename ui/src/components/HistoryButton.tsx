'use client';

import React, { useState } from 'react';
import {
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Typography,
  Box,
} from '@mui/material';
import HistoryIcon from '@mui/icons-material/History';
import { format } from 'date-fns';
import { Job, JobStatus } from '@/types/job.types';
import { fetchJobById } from '@/services/job.service';

interface HistoryButtonProps {
  jobId: number;
  jobName: string;
}

const STATUS_COLORS: Record<JobStatus, string> = {
  PENDING: '#FFA500',
  RUNNING: '#2196F3',
  COMPLETED: '#4CAF50',
  FAILED: '#F44336',
};

export const HistoryButton: React.FC<HistoryButtonProps> = ({
  jobId,
  jobName,
}) => {
  const [open, setOpen] = useState(false);
  const [jobDetails, setJobDetails] = useState<Job | null>(null);
  const [loading, setLoading] = useState(false);

  const handleOpen = async () => {
    setOpen(true);
    setLoading(true);
    
    try {
      // Fetch job details with full status history
      const data = await fetchJobById(jobId);
      setJobDetails(data);
    } catch (error) {
      console.error('Failed to fetch job history:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setOpen(false);
    setJobDetails(null);
  };

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'MMM dd, yyyy HH:mm:ss');
    } catch {
      return dateString;
    }
  };

  return (
    <>
      <IconButton
        onClick={handleOpen}
        color="primary"
        size="small"
        title="View Status History"
        aria-label={`View status history for job ${jobName}`}
      >
        <HistoryIcon />
      </IconButton>

      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="md"
        fullWidth
        aria-labelledby="history-dialog-title"
        aria-describedby="history-dialog-description"
      >
        <DialogTitle id="history-dialog-title">
          <Box>
            <Typography variant="h6" component="div">
              Status History
            </Typography>
            <Typography variant="body2" color="text.secondary" id="history-dialog-description">
              {jobName} (ID: {jobId})
            </Typography>
          </Box>
        </DialogTitle>
        
        <DialogContent>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
              <Typography>Loading history...</Typography>
            </Box>
          ) : jobDetails && jobDetails.statuses && jobDetails.statuses.length > 0 ? (
            <TableContainer component={Paper} variant="outlined">
              <Table aria-label="Job status history">
                <TableHead>
                  <TableRow sx={{ backgroundColor: 'grey.100' }}>
                    <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Timestamp</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {jobDetails.statuses
                    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
                    .map((status) => (
                      <TableRow key={status.id} hover>
                        <TableCell>
                          <Chip
                            label={status.status_type}
                            aria-label={`Status: ${status.status_type}`}
                            sx={{
                              backgroundColor: STATUS_COLORS[status.status_type],
                              color: 'white',
                              fontWeight: 'bold',
                            }}
                          />
                        </TableCell>
                        <TableCell>{formatDate(status.timestamp)}</TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </TableContainer>
          ) : (
            <Box sx={{ p: 4, textAlign: 'center' }}>
              <Typography color="text.secondary">
                No status history available
              </Typography>
            </Box>
          )}
        </DialogContent>
        
        <DialogActions>
          <Button onClick={handleClose} color="primary" aria-label="Close history dialog">
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};
