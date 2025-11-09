'use client';

import React, { useState } from 'react';
import {
  TextField,
  Paper,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  SelectChangeEvent,
  Button,
  Chip,
  Box,
} from '@mui/material';
import { Clear as ClearIcon } from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { JobStatus } from '@/types/job.types';

interface FilterBarProps {
  onFilterChange: (filters: {
    name?: string;
    status?: string;
    created_after?: string;
    created_before?: string;
  }) => void;
  resetTrigger?: number;
}

export const FilterBar: React.FC<FilterBarProps> = ({ onFilterChange, resetTrigger }) => {
  const [name, setName] = useState('');
  const [statuses, setStatuses] = useState<JobStatus[]>([]);
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);

  // Reset filters when resetTrigger changes
  React.useEffect(() => {
    if (resetTrigger !== undefined && resetTrigger > 0) {
      setName('');
      setStatuses([]);
      setStartDate(null);
      setEndDate(null);
      // Notify parent that filters are cleared
      onFilterChange({});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetTrigger]);

  const handleNameChange = (value: string) => {
    setName(value);
    applyFilters({ name: value, statuses, startDate, endDate });
  };

  const handleStatusChange = (event: SelectChangeEvent<typeof statuses>) => {
    const value = event.target.value;
    const selectedStatuses = typeof value === 'string' ? value.split(',') : value;
    setStatuses(selectedStatuses as JobStatus[]);
    applyFilters({ name, statuses: selectedStatuses as JobStatus[], startDate, endDate });
  };

  const handleStartDateChange = (date: Date | null) => {
    setStartDate(date);
    applyFilters({ name, statuses, startDate: date, endDate });
  };

  const handleEndDateChange = (date: Date | null) => {
    setEndDate(date);
    applyFilters({ name, statuses, startDate, endDate: date });
  };

  const handleClearFilters = () => {
    setName('');
    setStatuses([]);
    setStartDate(null);
    setEndDate(null);
    onFilterChange({});
  };

  const applyFilters = (filters: {
    name: string;
    statuses: JobStatus[];
    startDate: Date | null;
    endDate: Date | null;
  }) => {
    const filterParams: {
      name?: string;
      status?: string;
      created_after?: string;
      created_before?: string;
    } = {};

    if (filters.name && filters.name.trim()) {
      filterParams.name = filters.name.trim();
    }

    // Join multiple statuses with comma
    if (filters.statuses && filters.statuses.length > 0) {
      filterParams.status = filters.statuses.join(',');
    }

    if (filters.startDate) {
      filterParams.created_after = filters.startDate.toISOString();
    }

    if (filters.endDate) {
      // Set to end of day
      const endOfDay = new Date(filters.endDate);
      endOfDay.setHours(23, 59, 59, 999);
      filterParams.created_before = endOfDay.toISOString();
    }

    onFilterChange(filterParams);
  };

  return (
    <Paper elevation={1} sx={{ p: 2, mb: 3 }} aria-label="Job filters">
      <LocalizationProvider dateAdapter={AdapterDateFns}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={6} md={2.4}>
            <TextField
              label="Filter by Name"
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              fullWidth
              size="small"
              placeholder="Search jobs..."
              inputProps={{
                'aria-label': 'Filter jobs by name',
              }}
            />
          </Grid>
          
          <Grid item xs={12} sm={6} md={2.4}>
            <FormControl fullWidth size="small">
              <InputLabel id="status-filter-label">Filter by Status</InputLabel>
              <Select
                labelId="status-filter-label"
                id="status-filter"
                multiple
                value={statuses}
                label="Filter by Status"
                onChange={handleStatusChange}
                aria-label="Filter jobs by status"
                renderValue={(selected) => (
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    {selected.map((value) => (
                      <Chip key={value} label={value} size="small" />
                    ))}
                  </Box>
                )}
              >
                <MenuItem value="PENDING">PENDING</MenuItem>
                <MenuItem value="RUNNING">RUNNING</MenuItem>
                <MenuItem value="COMPLETED">COMPLETED</MenuItem>
                <MenuItem value="FAILED">FAILED</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          
          <Grid item xs={12} sm={6} md={2.4}>
            <DatePicker
              label="Created After"
              value={startDate}
              onChange={handleStartDateChange}
              slotProps={{
                textField: {
                  size: 'small',
                  fullWidth: true,
                  inputProps: {
                    'aria-label': 'Filter jobs created after date',
                  },
                },
              }}
            />
          </Grid>
          
          <Grid item xs={12} sm={6} md={2.4}>
            <DatePicker
              label="Created Before"
              value={endDate}
              onChange={handleEndDateChange}
              slotProps={{
                textField: {
                  size: 'small',
                  fullWidth: true,
                  inputProps: {
                    'aria-label': 'Filter jobs created before date',
                  },
                },
              }}
            />
          </Grid>
          
          <Grid item xs={12} sm={6} md={2.4}>
            <Button
              variant="outlined"
              startIcon={<ClearIcon />}
              onClick={handleClearFilters}
              fullWidth
              sx={{ height: '40px' }}
              aria-label="Clear all filters"
            >
              Clear Filters
            </Button>
          </Grid>
        </Grid>
      </LocalizationProvider>
    </Paper>
  );
};
