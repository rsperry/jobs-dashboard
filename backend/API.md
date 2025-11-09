# Job Dashboard API Documentation

## Base URL

```
http://localhost:8000/api/
```

## Overview

This API provides a job execution tracking system. Jobs can be created and tracked through various status states (PENDING, RUNNING, COMPLETED, FAILED). Each status change is recorded with a timestamp, maintaining a complete history of the job's lifecycle.

## Jobs API

### List Jobs

Get a paginated list of all jobs with their current status. Supports filtering by name and creation date.

```http
GET /api/jobs/
```

**Query Parameters:**

| Parameter | Type | Description | Default |
|-----------|------|-------------|---------|
| name | string | Filter by job name (case-insensitive partial match) | - |
| status | string | Filter by current status. Supports multiple values separated by comma. Valid: PENDING, RUNNING, COMPLETED, FAILED. Example: `status=PENDING,RUNNING` | - |
| created_after | datetime | Filter jobs created on or after this date (ISO 8601 format) | - |
| created_before | datetime | Filter jobs created on or before this date (ISO 8601 format) | - |
| ordering | string | Sort by field(s). Prefix with `-` for descending. Valid: `name`, `status`, `created_at`. Multiple values comma-separated (e.g., `-created_at,name`) | `-created_at` |
| page | integer | Page number | 1 |
| page_size | integer | Number of results per page (max: 100) | 10 |

**Example Requests:**

```http
# Get first page with default page size (10)
GET /api/jobs/

# Get page 2 with 25 results per page
GET /api/jobs/?page=2&page_size=25

# Filter by name
GET /api/jobs/?name=simulation

# Filter by status (single)
GET /api/jobs/?status=RUNNING

# Filter by multiple statuses (comma-separated)
GET /api/jobs/?status=PENDING,RUNNING

# Filter by multiple statuses (different combination)
GET /api/jobs/?status=COMPLETED,FAILED

# Filter by creation date range
GET /api/jobs/?created_after=2025-11-01T00:00:00Z&created_before=2025-11-05T23:59:59Z

# Sort by name ascending
GET /api/jobs/?ordering=name

# Sort by name descending
GET /api/jobs/?ordering=-name

# Sort by status ascending
GET /api/jobs/?ordering=status

# Sort by status descending
GET /api/jobs/?ordering=-status

# Sort by created date ascending (oldest first)
GET /api/jobs/?ordering=created_at

# Sort by created date descending (newest first, default)
GET /api/jobs/?ordering=-created_at

# Multiple sort fields (status descending, then name ascending)
GET /api/jobs/?ordering=-status,name

# Combine filters and sorting (multiple statuses example)
GET /api/jobs/?name=ML&status=COMPLETED,RUNNING&created_after=2025-11-01T00:00:00Z&ordering=-created_at&page_size=5
```

**Response:**

```json
{
  "count": 42,
  "next": "http://localhost:8000/api/jobs/?page=2",
  "previous": null,
  "results": [
    {
      "id": 1,
      "name": "Fluid Dynamics Simulation",
      "created_at": "2025-11-04T10:00:00Z",
      "updated_at": "2025-11-04T10:30:00Z",
      "current_status": "RUNNING"
    },
    {
      "id": 2,
      "name": "ML Model Training",
      "created_at": "2025-11-04T11:00:00Z",
      "updated_at": "2025-11-04T11:00:00Z",
      "current_status": "PENDING"
    }
  ]
}
```

**Response Fields:**

| Field | Type | Description |
|-------|------|-------------|
| count | integer | Total number of jobs matching the filters |
| next | string/null | URL for the next page, or null if no more pages |
| previous | string/null | URL for the previous page, or null if on first page |
| results | array | Array of job objects for the current page |

**Job Object Fields:**

| Field | Type | Description |
|-------|------|-------------|
| id | integer | Unique job identifier |
| name | string | Job name |
| created_at | datetime | Timestamp when job was created |
| updated_at | datetime | Timestamp of last update |
| current_status | string | Current status (latest status entry) |

---

### Create Job

Create a new job. Automatically creates an initial status entry with `PENDING` status.

```http
POST /api/jobs/
Content-Type: application/json
```

**Request Body:**

```json
{
  "name": "Data Processing Pipeline"
}
```

**Required Fields:**
- `name` (string, 1-200 characters, cannot be empty or whitespace)

**Response:** `201 Created`

```json
{
  "id": 3,
  "name": "Data Processing Pipeline",
  "created_at": "2025-11-05T10:00:00Z",
  "updated_at": "2025-11-05T10:00:00Z",
  "current_status": "PENDING"
}
```

---

### Retrieve Job

Get detailed information about a specific job, including full status history.

```http
GET /api/jobs/{id}/
```

**Path Parameters:**
- `id` (integer): Job ID

**Response:**

```json
{
  "id": 1,
  "name": "Fluid Dynamics Simulation",
  "created_at": "2025-11-04T10:00:00Z",
  "updated_at": "2025-11-04T10:30:00Z",
  "current_status": "COMPLETED",
  "statuses": [
    {
      "id": 3,
      "job_id": 1,
      "status_type": "COMPLETED",
      "timestamp": "2025-11-04T10:30:00Z"
    },
    {
      "id": 2,
      "job_id": 1,
      "status_type": "RUNNING",
      "timestamp": "2025-11-04T10:05:00Z"
    },
    {
      "id": 1,
      "job_id": 1,
      "status_type": "PENDING",
      "timestamp": "2025-11-04T10:00:00Z"
    }
  ]
}
```

**Note:** Statuses are ordered by timestamp (most recent first).

---

### Update Job Status

Update a job's status by creating a new status entry. This preserves the complete status history.

```http
PATCH /api/jobs/{id}/
Content-Type: application/json
```

**Path Parameters:**
- `id` (integer): Job ID

**Request Body:**

```json
{
  "status_type": "RUNNING"
}
```

**Required Fields:**
- `status_type` (string): Must be one of: `PENDING`, `RUNNING`, `COMPLETED`, `FAILED`

**Response:**

```json
{
  "id": 1,
  "name": "Fluid Dynamics Simulation",
  "created_at": "2025-11-04T10:00:00Z",
  "updated_at": "2025-11-04T10:05:00Z",
  "current_status": "RUNNING",
  "statuses": [
    {
      "id": 2,
      "job_id": 1,
      "status_type": "RUNNING",
      "timestamp": "2025-11-04T10:05:00Z"
    },
    {
      "id": 1,
      "job_id": 1,
      "status_type": "PENDING",
      "timestamp": "2025-11-04T10:00:00Z"
    }
  ]
}
```

**Note:** Full updates (PUT) are not supported. Attempting a PUT request will return `405 Method Not Allowed`.

---

### Delete Job

Delete a job and all associated status entries.

```http
DELETE /api/jobs/{id}/
```

**Path Parameters:**
- `id` (integer): Job ID

**Response:** `204 No Content`

All associated `JobStatus` entries are automatically deleted via CASCADE.

---

## Status Types

The following status types are supported:

| Status | Description |
|--------|-------------|
| `PENDING` | Job is created and waiting to start |
| `RUNNING` | Job is currently executing |
| `COMPLETED` | Job finished successfully |
| `FAILED` | Job encountered an error |

---

## Sorting

The API supports sorting results by multiple fields. Use the `ordering` query parameter to specify sort order.

### Supported Sort Fields

- `name` - Job name (alphabetical)
- `status` - Job status (ordered as: PENDING → RUNNING → COMPLETED → FAILED)
- `created_at` - Creation timestamp

### Sort Direction

- **Ascending**: Use field name directly (e.g., `ordering=name`)
- **Descending**: Prefix field name with `-` (e.g., `ordering=-created_at`)
- **Multiple fields**: Comma-separate fields (e.g., `ordering=status,-created_at`)

### Default Sorting

If no `ordering` parameter is provided, jobs are sorted by newest first (`-created_at`).

### Sorting Examples

See the [List Jobs](#list-jobs) section for detailed examples.

---

## Error Responses

### 400 Bad Request

Validation error or invalid data.

```json
{
  "name": [
    "This field is required."
  ]
}
```

or

```json
{
  "status_type": [
    "Invalid status type. Must be one of: PENDING, RUNNING, COMPLETED, FAILED"
  ]
}
```

### 404 Not Found

Job with specified ID does not exist.

```json
{
  "detail": "Not found."
}
```

### 405 Method Not Allowed

Attempting to use an unsupported HTTP method (e.g., PUT).

```json
{
  "detail": "Method not allowed. Use PATCH to update job status."
}
```

---

## Example Workflows

### Basic Job Lifecycle

1. **Create a job:**
   ```bash
   POST /api/jobs/
   {"name": "My Job"}
   # Response: Job created with PENDING status
   ```

2. **Start the job:**
   ```bash
   PATCH /api/jobs/1/
   {"status_type": "RUNNING"}
   # Response: Status updated to RUNNING
   ```

3. **Complete the job:**
   ```bash
   PATCH /api/jobs/1/
   {"status_type": "COMPLETED"}
   # Response: Status updated to COMPLETED
   ```

4. **View full history:**
   ```bash
   GET /api/jobs/1/
   # Response: Job details with all status entries
   ```

### Handling Failed Jobs

```bash
# Job encounters an error
PATCH /api/jobs/1/
{"status_type": "FAILED"}

# View when it failed
GET /api/jobs/1/
# Check the statuses array for timestamps
```
