# Jobs Dashboard API Backend

A production-ready Django REST API for managing job execution tracking with status history. Built with Django 5+, PostgreSQL, and Docker.

## Features

- **Django 5+** with **Python 3.11+**
- **PostgreSQL 15** database with health checks
- **Django REST Framework** for RESTful API
- **Docker & Docker Compose** for containerization
- **Complete status history tracking** for jobs
- **Filtering, sorting, and pagination** support
- **Type hints** throughout the codebase
- **Clean architecture** with service layer pattern
- **Comprehensive testing** with pytest
- **Environment-based configuration**

## Architecture Overview

### Models

#### Job Model
- `id`: AutoField (primary key, auto-generated)
- `name`: CharField (max 200 characters, required)
- `created_at`: DateTimeField (auto-generated on creation)
- `updated_at`: DateTimeField (auto-updated on modification)
- `current_status`: Property (returns latest JobStatus entry)

#### JobStatus Model
- `id`: AutoField (primary key, auto-generated)
- `job`: ForeignKey to Job (CASCADE delete, related_name="statuses")
- `status_type`: CharField (choices: PENDING, RUNNING, COMPLETED, FAILED)
- `timestamp`: DateTimeField (auto-generated on creation)

**Relationship**: Each Job can have multiple JobStatus entries, maintaining a complete audit trail of status changes.

### Status Types

| Status | Description |
|--------|-------------|
| `PENDING` | Job is created and waiting to start |
| `RUNNING` | Job is currently executing |
| `COMPLETED` | Job finished successfully |
| `FAILED` | Job encountered an error |

### API Architecture

- **Models**: Define data structure with relationships
- **Serializers**: Handle JSON serialization/deserialization
  - `JobSerializer`: List view (current status only)
  - `JobDetailSerializer`: Detail view (includes full status history)
  - `JobUpdateSerializer`: Status updates only
- **Services**: Business logic layer (status creation, transactions)
- **Views**: RESTful API endpoints with filtering and pagination
- **ViewSet**: `JobViewSet` provides all CRUD operations

## Project Structure

```
backend/
├── apps/
│   └── jobs/
│       ├── __init__.py
│       ├── admin.py               # Django admin configuration
│       ├── apps.py                # App configuration
│       ├── filters.py             # Query filters
│       ├── models.py              # Job and JobStatus models
│       ├── schemas.py             # Pydantic validation schemas
│       ├── serializers.py         # DRF serializers
│       ├── services.py            # Business logic layer
│       ├── tests.py               # Unit tests
│       ├── urls.py                # URL routing
│       └── views.py               # API views
├── config/
│   ├── settings/
│   │   ├── base.py                # Base settings
│   │   ├── dev.py                 # Development settings
│   │   └── prod.py                # Production settings
│   ├── urls.py                    # Root URL configuration
│   ├── asgi.py                    # ASGI configuration
│   └── wsgi.py                    # WSGI configuration
├── API.md                         # Complete API documentation
├── docker-compose.yml             # Docker orchestration
├── Dockerfile                     # Container definition
├── manage.py                      # Django management script
├── pytest.ini                     # Test configuration
├── requirements.txt               # Python dependencies
└── README.md                      # This file
```
├── pytest.ini                     # Pytest configuration
├── pyproject.toml                 # Black configuration
├── requirements.in                # Base dependencies
├── requirements-dev.in            # Development dependencies
└── setup.cfg                      # Flake8, isort, mypy configuration
```

## Quick Start with Docker

### Using the Root Makefile (Recommended)

From the project root directory:

```bash
# Build all services
make build

# Start all services (backend, database, frontend)
make up

# Run tests
make test

# Stop all services
make stop

# Clean up containers and volumes
make clean
```

### Direct Docker Commands

```bash
# From the root directory
docker compose up -d

# View logs
docker compose logs -f backend

# Run migrations (done automatically on startup)
docker compose exec backend python manage.py migrate

# Create a superuser
docker compose exec backend python manage.py createsuperuser

# Access the application
# API: http://localhost:8000/api/jobs/
# Admin: http://localhost:8000/admin/
```

## API Endpoints

See [API.md](API.md) for complete API documentation.

**Quick Reference:**

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/jobs/` | List all jobs with pagination, filtering, sorting |
| POST | `/api/jobs/` | Create a new job (auto-creates PENDING status) |
| GET | `/api/jobs/{id}/` | Get job details with full status history |
| PATCH | `/api/jobs/{id}/` | Update job status (creates new status entry) |
| DELETE | `/api/jobs/{id}/` | Delete job and all status history |

**Query Parameters:**
- `name` - Filter by job name (partial match)
- `status` - Filter by status (supports multiple: `PENDING,RUNNING`)
- `created_after` / `created_before` - Filter by date range
- `ordering` - Sort by `name`, `status`, `created_at` (prefix `-` for descending)
- `page` / `page_size` - Pagination controls

## Testing

```bash
# Run tests via Makefile (from root)
make test

# Or run directly in backend container
docker compose exec backend pytest

# Run with coverage
docker compose exec backend pytest --cov=apps --cov-report=html

# Run specific test file
docker compose exec backend pytest apps/jobs/tests.py

# Run specific test
docker compose exec backend pytest apps/jobs/tests.py::TestJobModel::test_create_job
```

## Local Development (Without Docker)

### 1. Setup Virtual Environment

```bash
# Create virtual environment
python3.11 -m venv venv

# Activate virtual environment
source venv/bin/activate  # Linux/Mac
# or
.\venv\Scripts\activate  # Windows

# Install dependencies
pip install -r requirements.txt
pip install -r requirements-dev.txt
```

### 2. Setup PostgreSQL

Make sure PostgreSQL is running and create a database:

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE jobs_dashboard;

# Update .env with your local database URL
# DATABASE_URL=postgres://postgres:password@localhost:5432/jobs_dashboard
```

### 3. Run Migrations and Start Server

```bash
# Run migrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser

# Run development server
python manage.py runserver
```

## Usage Examples

### Create a Job

```bash
curl -X POST http://localhost:8000/api/jobs/ \
  -H "Content-Type: application/json" \
  -d '{"name": "Data Pipeline Job"}'
```

**Response:**
```json
{
  "id": 1,
  "name": "Data Pipeline Job",
  "created_at": "2025-11-08T10:00:00Z",
  "updated_at": "2025-11-08T10:00:00Z",
  "current_status": "PENDING"
}
```

### List All Jobs

```bash
curl http://localhost:8000/api/jobs/
```

### Filter Jobs

```bash
# Filter by status
curl "http://localhost:8000/api/jobs/?status=RUNNING"

# Filter by multiple statuses
curl "http://localhost:8000/api/jobs/?status=PENDING,RUNNING"

# Filter by name
curl "http://localhost:8000/api/jobs/?name=pipeline"

# Combined filters with sorting
curl "http://localhost:8000/api/jobs/?status=COMPLETED&ordering=-created_at"
```

### Get Job Details with History

```bash
curl http://localhost:8000/api/jobs/1/
```

**Response:**
```json
{
  "id": 1,
  "name": "Data Pipeline Job",
  "created_at": "2025-11-08T10:00:00Z",
  "updated_at": "2025-11-08T10:05:00Z",
  "current_status": "RUNNING",
  "statuses": [
    {
      "id": 2,
      "job_id": 1,
      "status_type": "RUNNING",
      "timestamp": "2025-11-08T10:05:00Z"
    },
    {
      "id": 1,
      "job_id": 1,
      "status_type": "PENDING",
      "timestamp": "2025-11-08T10:00:00Z"
    }
  ]
}
```

### Update Job Status

```bash
curl -X PATCH http://localhost:8000/api/jobs/1/ \
  -H "Content-Type: application/json" \
  -d '{"status_type": "COMPLETED"}'
```

### Delete a Job

```bash
curl -X DELETE http://localhost:8000/api/jobs/1/
```

## Admin Interface

Access the Django admin at: http://localhost:8000/admin/

Features:
- View all jobs with current status
- View complete status history for each job
- JobStatus entries are read-only (created via API only)
- Search and filter capabilities

## Environment Variables

Key environment variables:

```bash
# Django Settings
DJANGO_SETTINGS_MODULE=config.settings.prod
SECRET_KEY=your-secret-key-here
DEBUG=False
ALLOWED_HOSTS=localhost,127.0.0.1

# Database (configured in docker-compose.yml)
POSTGRES_DB=jobs_db
POSTGRES_USER=jobs_user
POSTGRES_PASSWORD=jobs_password

# CORS
CORS_ALLOWED_ORIGINS=http://localhost:3000
```

## Docker Commands

```bash
# From project root
make build          # Build all containers
make up             # Start all services
make test           # Run tests
make stop           # Stop services
make clean          # Remove containers and volumes

# Direct docker compose commands
docker compose up -d
docker compose logs -f backend
docker compose exec backend python manage.py shell
docker compose down
```

## Troubleshooting

### Database Connection Issues

```bash
# Check services are running
docker compose ps

# Check backend logs
docker compose logs backend

# Check database logs
docker compose logs db

# Restart services
docker compose restart
```

### Migration Issues

```bash
# Check migration status
docker compose exec backend python manage.py showmigrations

# Create new migrations
docker compose exec backend python manage.py makemigrations

# Apply migrations
docker compose exec backend python manage.py migrate
```

## Key Features

### Complete Status History
- Every status change is recorded with timestamp
- Full audit trail for each job
- Immutable history (status entries are never modified)

### Flexible Filtering
- Filter by single or multiple statuses
- Date range filtering
- Name-based search (partial match)
- Combine multiple filters

### Sorting
- Sort by name, status, or creation date
- Ascending or descending order
- Multi-field sorting support

### Pagination
- Configurable page size (default: 10, max: 100)
- Standard next/previous links
- Total count in response

## License

MIT License - feel free to use this project as a template for your applications.
