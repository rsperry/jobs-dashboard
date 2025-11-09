# Jobs Dashboard - Full-Stack Application

A production-ready job management dashboard built with Django REST Framework, PostgreSQL, and Next.js, orchestrated with Docker Compose.

## Features

- ✅ **Job Management**: Create, update, filter, sort, and delete jobs
- ✅ **Status Tracking**: Track job status changes with complete history
- ✅ **Advanced Filtering**: Filter by name, multiple statuses, and date ranges
- ✅ **Sortable Columns**: Sort by name, status, or creation date
- ✅ **Status History**: View complete audit trail of status changes
- ✅ **Responsive UI**: Material-UI based interface with accessibility support
- ✅ **REST API**: Complete RESTful API with filtering, sorting, and pagination
- ✅ **E2E Testing**: Comprehensive Playwright test coverage
- ✅ **Docker Orchestration**: Full containerized deployment

## Prerequisites

- Docker and Docker Compose v2+
- Make utility (included on macOS/Linux)
- Node.js 18+ (for local development only)

## Quick Start

```bash
# 1. Build all Docker images and run tests
make test

# 2. Build all Docker images (not required if you ran make test)
make build

# 3. Start the entire application stack
make up

# 4. Access the application
# - Frontend: http://localhost:3000
# - Backend API: http://localhost:8000
# - API Docs: http://localhost:8000/api/jobs/
# - Admin: http://localhost:8000/admin (create superuser first)
```

## Architecture

The application consists of three containerized services:

### Services

1. **PostgreSQL Database** (Port 5433)
   - PostgreSQL 15
   - Persistent data storage with Docker volumes
   - Health checks for reliable startup
   - Accessible at `localhost:5433`

2. **Django REST Framework Backend** (Port 8000)
   - Python 3.11
   - REST API with filtering, sorting, pagination
   - Automatic migrations on startup
   - Job and status management
   - Admin interface at `/admin`

3. **Next.js Frontend** (Port 3000)
   - Next.js 14 with App Router
   - Material-UI v5 components
   - TypeScript for type safety
   - Production build with standalone output (~3-5s startup)
   - Development mode available with hot-reload

### Network & Volumes

- **Network**: `jobs-network` (shared bridge network)
- **Volume**: `postgres_data` (persists database data)
- **Health Checks**: All services have health monitoring

## Makefile Commands

### Core Commands

- `make build` - Build all Docker images (production mode)
- `make build-dev` - Build Docker images (development mode with hot-reload)
- `make up` - Start application stack (production - fast ~3-5s startup)
- `make up-dev` - Start application stack (development - hot-reload enabled)
- `make test` - Run Playwright E2E tests (5 comprehensive tests)
- `make stop` - Stop running containers
- `make clean` - Remove volumes/networks for a clean slate (prompts for confirmation)
- `make clean-force` - Force clean without confirmation

### Service Management

- `make restart` - Restart the application stack
- `make status` - Check container status
- `make logs` - View logs from all containers (live tail)
- `make logs-backend` - View backend logs only
- `make logs-frontend` - View frontend logs only
- `make logs-db` - View database logs only

### Database & Backend

- `make migrate` - Run Django migrations
- `make createsuperuser` - Create Django superuser for admin access
- `make shell` - Access Django Python shell
- `make dbshell` - Access PostgreSQL shell

### Testing

- `make test` - Run all Playwright E2E tests headlessly
- `make test-headed` - Run tests with visible browser
- `make test-report` - View Playwright HTML test report

### Development

- `make install-ui` - Install frontend dependencies locally

### Help

- `make help` - Display all available commands with descriptions

## Environment Variables

Copy `.env.example` to `.env` to customize configuration:

```bash
cp .env.example .env
```

### Available Variables

**Database:**
- `POSTGRES_DB` - Database name (default: `jobs_dashboard`)
- `POSTGRES_USER` - Database user (default: `postgres`)
- `POSTGRES_PASSWORD` - Database password (default: `postgres`)

**Django Backend:**
- `DJANGO_SETTINGS_MODULE` - Settings module (default: `config.settings.dev`)
- `SECRET_KEY` - Django secret key (change in production!)
- `DEBUG` - Debug mode (default: `True`)
- `ALLOWED_HOSTS` - Allowed hosts (default: `localhost,127.0.0.1`)
- `DATABASE_URL` - Database connection string

**Frontend:**
- `NEXT_PUBLIC_API_BASE_URL` - Backend API URL (default: `http://localhost:8000`)

**Note**: The `.env.example` file includes sensible defaults for local development. For production deployment, ensure you change sensitive values like `SECRET_KEY` and `POSTGRES_PASSWORD`.

## Development Workflow

### Initial Setup

```bash
# Clone the repository
git clone <repository-url>
cd jobs

# Build containers (choose one)
make build        # Production mode (faster startup)
make build-dev    # Development mode (hot-reload)

# Start services (choose one)
make up          # Production mode
make up-dev      # Development mode with hot-reload

# Check services are running
make status
```

### Database Setup

```bash
# Migrations run automatically on startup, but you can run manually:
make migrate

# Create admin user for Django admin interface
make createsuperuser

# Access admin at http://localhost:8000/admin
```

### Testing

```bash
# Run all E2E tests (headless)
make test

# Run tests with visible browser (useful for debugging)
make test-headed

# View test report after running tests
make test-report
```

### Monitoring & Debugging

```bash
# View all logs
make logs

# View specific service logs
make logs-backend
make logs-frontend
make logs-db

# Check container status
make status

# Access Django shell for debugging
make shell

# Access database directly
make dbshell
```

### Making Changes

**Backend Changes:**
- Code changes are reflected immediately (volume mounted)
- Django auto-reloads on file changes
- Migrations: `make migrate` after model changes

**Frontend Changes (Development Mode):**
- Use `make up-dev` for hot-reload
- Changes reflect instantly in browser
- No container restart needed

**Frontend Changes (Production Mode):**
- Requires rebuild: `make build && make restart`
- Or switch to dev mode: `make stop && make up-dev`

### Cleanup

```bash
# Stop containers
make stop

# Clean restart (preserves data)
make restart

# Full cleanup (removes volumes - DELETES DATA!)
make clean

# Force cleanup without confirmation
make clean-force
```

## Troubleshooting

### Port Conflicts

If you see "port already allocated" errors:

```bash
# The Makefile automatically stops conflicting services
# But if issues persist, manually stop them:
cd backend && docker compose down
cd ui && docker compose down

# Then start from root
cd ..
make up
```

### Services Not Starting

Check logs for the problematic service:

```bash
make logs-backend   # Backend issues
make logs-frontend  # Frontend issues
make logs-db        # Database issues
```

Common issues:
- **Database not ready**: Wait a few seconds for health checks to pass
- **Port conflicts**: Use commands above to stop conflicting services
- **Build failures**: Try `make clean && make build`

### Database Connection Errors

```bash
# Check database is running
make status

# View database logs
make logs-db

# Reset database (WARNING: deletes all data)
make clean
make up
make migrate
make createsuperuser
```

### Frontend Not Loading

```bash
# Check frontend container status
make logs-frontend

# Common causes:
# - Build still in progress (production mode takes ~60-90s)
# - Port 3000 in use by another process
# - Environment variables not set

# Try rebuilding
make stop
make build
make up
```

### Tests Failing

```bash
# Ensure all services are healthy
make status
docker compose ps  # Look for "(healthy)" status

# View test output in headed mode
make test-headed

# Check service logs during test
make logs

# Common issues:
# - Services not fully started (wait 10-15 seconds after `make up`)
# - Database not populated
# - Network issues between containers
```

### Performance Issues

**Slow Frontend Startup (Production Mode):**
- Expected: Next.js production build optimizes for runtime speed
- Build time: ~60-90 seconds
- Startup time: ~3-5 seconds
- **Solution**: Use `make up-dev` for development with hot-reload

**Database Performance:**
- Check volume: `docker volume ls | grep postgres`
- Reset if needed: `make clean && make up`

### Clean Slate Reset

When all else fails:

```bash
# Stop everything
make stop

# Remove all containers, volumes, and networks
make clean  # Will prompt for confirmation

# Rebuild from scratch
make build
make up
make migrate
make createsuperuser
```

## Project Structure

```
jobs/
├── backend/               # Django REST Framework backend
│   ├── apps/
│   │   └── jobs/         # Jobs app with models, views, serializers
│   ├── config/           # Django settings and configuration
│   ├── Dockerfile        # Backend container definition
│   ├── requirements.txt  # Python dependencies
│   ├── manage.py         # Django management script
│   └── README.md         # Backend documentation
├── ui/                   # Next.js frontend
│   ├── src/
│   │   ├── app/         # Next.js 14 App Router
│   │   ├── components/  # React components
│   │   ├── context/     # React Context for state
│   │   ├── hooks/       # Custom React hooks
│   │   ├── services/    # API client services
│   │   └── types/       # TypeScript type definitions
│   ├── tests/           # Playwright E2E tests
│   ├── Dockerfile       # Frontend container definition
│   ├── package.json     # Node.js dependencies
│   └── README.md        # Frontend documentation
├── docker-compose.yml    # Main orchestration file
├── docker-compose.dev.yml # Development overrides
├── Makefile             # Automation commands
├── .env.example         # Environment template
└── README.md            # This file
```

## Technology Stack

### Backend
- **Framework**: Django 4.2 with Django REST Framework
- **Language**: Python 3.11
- **Database**: PostgreSQL 15
- **API**: RESTful with filtering, sorting, pagination
- **Features**: Status history tracking, admin interface

### Frontend
- **Framework**: Next.js 14.2.33 (App Router)
- **Language**: TypeScript 5
- **UI Library**: Material-UI v5 with Emotion
- **State**: React Context API
- **HTTP Client**: Axios
- **Date Handling**: date-fns with MUI X Date Pickers

### Testing
- **E2E**: Playwright 1.56.1
- **Coverage**: 5 comprehensive test scenarios
- **Features**: Job creation, filtering, status changes, history modal, deletion

### DevOps
- **Containerization**: Docker with multi-stage builds
- **Orchestration**: Docker Compose v2
- **Production**: Optimized standalone Next.js output
- **Development**: Hot-reload support for both backend and frontend

## API Documentation

Complete API documentation is available:

- **Interactive Browsable API**: http://localhost:8000/api/jobs/
- **Backend README**: See `/backend/README.md` for architecture details
- **API Reference**: See `/backend/API.md` for complete endpoint documentation

### Quick API Examples

**List Jobs:**
```bash
curl http://localhost:8000/api/jobs/
```

**Create Job:**
```bash
curl -X POST http://localhost:8000/api/jobs/ \
  -H "Content-Type: application/json" \
  -d '{"name": "My New Job"}'
```

**Filter & Sort:**
```bash
# Multiple statuses, sorted by created date
curl "http://localhost:8000/api/jobs/?status=PENDING,RUNNING&ordering=-created_at"
```

**Update Status:**
```bash
curl -X POST http://localhost:8000/api/jobs/1/update-status/ \
  -H "Content-Type: application/json" \
  -d '{"status_type": "COMPLETED"}'
```

## Frontend Features

Complete UI documentation: See `/ui/README.md`

Key features:
- Job creation with validation
- Multi-status filtering (select multiple statuses)
- Sortable columns (name, status, created date)
- Status history modal with complete audit trail
- Date range filtering (created after/before)
- Pagination with configurable page size
- Responsive design with Material-UI
- Full accessibility support (ARIA labels)
- Real-time updates after operations

## Testing

The project includes comprehensive E2E testing:

```bash
# Run all 5 tests
make test

# Tests cover:
# 1. Job creation and validation
# 2. Name filtering
# 3. Job deletion with confirmation
# 4. Status changes (PENDING → RUNNING → COMPLETED → FAILED)
# 5. Status history modal accuracy
```

All tests:
- Run in serial to avoid conflicts
- Include proper cleanup
- Use accessibility-focused selectors
- Verify filter preservation
- Test complete user workflows

## Production Deployment

### Production Build

```bash
# Build optimized images
make build

# Start in production mode
make up

# Services ready:
# - Frontend: Optimized Next.js standalone build (~150MB image)
# - Backend: Django with gunicorn (configure in docker-compose.yml)
# - Database: PostgreSQL with persistent volume
```

### Performance Metrics

- **Frontend Image**: ~150MB (multi-stage build)
- **Frontend Startup**: ~3-5 seconds  
- **Build Time**: ~60-90 seconds (with cache)
- **Database**: Persistent storage with Docker volumes

### Production Checklist

Before deploying to production:

1. ✅ Change `SECRET_KEY` in `.env`
2. ✅ Set `DEBUG=False`
3. ✅ Update `ALLOWED_HOSTS`
4. ✅ Change `POSTGRES_PASSWORD`
5. ✅ Configure proper `NEXT_PUBLIC_API_BASE_URL`
6. ✅ Set up proper CORS in backend settings
7. ✅ Configure reverse proxy (nginx/traefik)
8. ✅ Set up SSL/TLS certificates
9. ✅ Configure database backups
10. ✅ Set up monitoring and logging

## Notes

- **Development Mode**: Use `make up-dev` for hot-reload during development
- **Production Mode**: Use `make up` for optimized production builds
- **Database Persistence**: Data persists in Docker volume across restarts
- **Auto-migrations**: Backend runs migrations automatically on startup
- **Health Checks**: All services have health monitoring for reliable startup
- **Port Cleanup**: Makefile automatically handles conflicting services
- **Test Isolation**: Tests run serially with proper cleanup between runs

## Additional Resources

- **Backend Documentation**: `/backend/README.md` - Django architecture and models
- **Backend API Reference**: `/backend/API.md` - Complete API endpoint documentation  
- **Frontend Documentation**: `/ui/README.md` - React components and features
- **Playwright Documentation**: https://playwright.dev
- **Next.js Documentation**: https://nextjs.org/docs
- **Django REST Framework**: https://www.django-rest-framework.org


## Development Notes:
Time spent: 6 hours

Prompts/Actions/Explanations
- Scaffold the backend
```
Help me scaffold a jobs dashboard app. This should be a production-ready Django application connected to a PostgreSQL database. Follow modern best practices and clean architecture principles.

Requirements
- Django 5+
- Python 3.11+
- PostgreSQL 17.6
- Use pip-tools for dependency management
- Environment variable config with django-environ
- Docker + docker-compose setup
- Django settings
- Use DRF for API endpoints
- No auth required
- Use type hints and Pydantic
- Set up black & flake8 pre-commit hooks
- PEP8 style
- Docstrings on public functions and classes
- Avoid fat views/models (business logic in services)
- Top-level apps/ directory with single placeholder example app

Output format
- Project file structure
- docker-compose.yml and Dockerfile
- Django settings files (base, dev, prod)
- PostgreSQL connection settings
- Sample .env.example
- Commands to initialize, migrate, and run server
- Instructions for building out the app
- Instructions for adding models
- Example model, view, URL, template

Provide all files, code, and commands needed.
```
- Fix Dockerfile defect
- Staticfiles app was added twice (once in base.py and then again in dev.py)
- Now add the API routes to the backend

```
Update jobs app:
Docker + docker-compose setup
1. Define a Job model with the following fields:Take a look through all the code, docs, configuration. Make sure everything is professional, follows best practices, and ready for production.
- id: Primary key (automatically generated).
- name: A string representing the job's name (e.g., "Fluid Dynamics
Simulation", "ML Model Training").
- created_at: Datetime field, automatically set on creation.
- updated_at: Datetime field, automatically updated on each save.

2. Define a JobStatus model with the following fields:
- id: Primary key (automatically generated).
- job: A foreign key linking to the Job model.
- status_type: A choice field with at least four distinct states (e.g.,
PENDING, RUNNING, COMPLETED, FAILED).
- timestamp: Datetime field, captures when the status was recorded.

3. Implement a RESTful API with the following endpoints:

- GET /api/jobs/: List all jobs. This endpoint should include the
current status for each job (i.e., the status_type from the latest
JobStatus entry for that job).
- POST /api/jobs/: Create a new job. Upon creation, an initial
JobStatus entry (e.g., PENDING) should be automatically created for
this job.
- PATCH /api/jobs/<id>/: Update a job. This action should involve
creating a new JobStatus entry for the job with the updated
status_type.
- DELETE /api/jobs/<id>/: Delete a specific job. Ensure that all
associated JobStatus entries are also deleted.
```
- AI wanted to delete pydantic schemas, stopped that
- Defined default value for all non-nullable fields. 
- Add initial filtering
```
Update GET /api/jobs to support filtering by name and creation date greater than and less than. Update GET /api/jobs to return results for pagination, how many records to return and which page. Update API.md to reflect these changes.
```
- Missing filtering multiple states at once, will come back to that if there's time
- Time for the frontend. Decided against WebSockets to keep it a little simpler (depending on requirements, would probably use WebSockets for production app)
```
Create a production-ready React application to display a job management dashboard. Do not create the backend APIs - they already exist. Follow modern best practices. 

Requirements
- React with Typescript
- Single page app
- Next.js for server-side rendering
- Material UI for styling
- Backend API docs provided in API.MD
- Single Page UI
    - Display a table with a list of jobs -> from backend API GET /api/jobs/
         - Display name, creation date and status of each job
         - For each job in the list, provide a mechanism (e.g., a dropdown, buttons, or a
modal) to update its status to any of the defined states (PENDING, RUNNING, COMPLETED, FAILED) -> Calls backend API PATCH /api/jobs/<id>/ with status_type = new state
         - Button to delete a job -> calls backend API DELETE /api/jobs/<id>/
         - Table should support pagination
         - Table should support filtering by name
         - Table should support filtering by create date (display a calendar and allow user to select start and end date)
    - Form for adding a new job
         - Input: Name 
         - Add Job button -> calls backend API POST /api/jobs/
- Include error handling for API calls
- Implement simple client-side validation for the new job form (e.g., name cannot
be empty).
- UI renders updates dynamically after creating, updating, or deleting jobs.
- Organize logically, ex: components, pages, hooks
- Use custom hooks for to seperate fetching logic and data processing
- Implement lazy loading
- State management using React Context API
- No auth required
- Docker + docker-compose setup

Output format
- Project file structure
- docker-compose.yml and Dockerfile
- Sample .env.example
- Commands to test and run app

Provide all files, code, and commands needed.
```
- Fix up filtering/sorting. To allow very large backend data sets, all filtering and sorting will be done on backend. Queries will will do filtering/sorting/pagination.
```
add filter by status 
```
```
Allow multiple statuses to be filtered at one time. Update the API, API doc and UI. All filtering logic should be done in backend via query.
```
```
Remove all client side filtering. When the filter changes, the data needs to be retrieved from the backend.
```
```
Add to the API the ability to sort by name, status, and created ascending and descending. Update the API.md doc appropraitely.
```
```
Update the UI to allow sorting columns in the jobs table by clicking on a column header. Add an icon to indicate which way the column is sorted. Sorting should trigger a query to the backend to retrieve new data.
```
- Queries are not optimized...
```
Ensure queries are optimized by only returning the data required per the filtering/pagination requirements on the API call.
```
- Add job history
```
Add a history column before delete column in the jobs table. When clicking on the history for each line, display a modal which shows the full status history of that job - each status change and the timestamp.
```
- Add clear filters
```
Add a button to clear filters
```
- Fix defect when changing status and deleting job
```
When the status of a job is changed, rerun the query to make sure the displayed honors current filters.
```
```
after deleting a record honor the current filters (do not clear)
```
- Fix 404 error
```
add fav icon to ui
```
- Add Playwrite tests
```
Add playwright tests:
1. Create new job and verify it appears in the jobs list with the status PENDING.
2. Filter the list of jobs by name and verify the jobs list contains only jobs that match that name.
3. Delete a job and verify that it is removed from the jobs list.
```
```
Add an end-to-end playwrite test for changing job status.
```
```
Add a playwrite test to display the job history and verify it's accurate.
```
- Fix tests so they are idempotent and handle no data in DB
- Add Docker-compose and Makefile at parent level to orchestrate overall test/start
```
Create a docker compose 2 that orchestrates start of Django backend,
PostgreSQL database, and React frontend. See backend/docker-compose.yml and ui/docker-compose.yml.

Include a Makefile with the following commands:
- make build: Builds the Docker images.
- make up: Starts the entire application stack using Docker Compose.
- make test: Runs your Playwright E2E tests.
- make stop: Stops the running Docker containers.
- make clean: Removes Docker volumes/networks if necessary for a
clean slate.
```
- Reordered Dockerfile to optimize build speed
- Clean up tests to use aria-labels
```
Add aria-label attributes to all UI elements
```
```
Update playwright tests to use aria-labels
```
- Doc cleanup and finalization
```
Make sure API.md is up to date. Move all other docs to README.md. Get rid of IMPLEMENTATION.md.
```
```
Make sure the UI readme is accurate and up-to-date for the UI
```
```
update README and make sure it's accurate
```
```
Take a look through all the code, docs, configuration. Make sure everything is professional, follows best practices, and ready for production.
```

## License

This project was created for demonstration purposes.
