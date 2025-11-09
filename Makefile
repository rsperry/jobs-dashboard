.PHONY: build up test stop clean restart logs help build-dev up-dev

# Default target
.DEFAULT_GOAL := help

# Build Docker images (production mode)
build:
	@echo "Building Docker images (production mode)..."
	docker compose build

# Build Docker images (development mode with hot-reload)
build-dev:
	@echo "Building Docker images (development mode)..."
	docker compose -f docker-compose.yml -f docker-compose.dev.yml build

# Start the entire application stack (production mode)
up:
	@echo "Starting application stack (production mode)..."
	@echo "Stopping any conflicting services..."
	@cd backend && docker compose down 2>/dev/null || true
	@cd ui && docker compose down 2>/dev/null || true
	@docker compose up -d
	@echo "Application is starting..."
	@echo "Backend will be available at http://localhost:8000"
	@echo "Frontend will be available at http://localhost:3000 (production build)"
	@echo "Database is running on port 5433"
	@echo ""
	@echo "Run 'make logs' to view container logs"

# Start the entire application stack (development mode with hot-reload)
up-dev:
	@echo "Starting application stack (development mode)..."
	@echo "Stopping any conflicting services..."
	@cd backend && docker compose down 2>/dev/null || true
	@cd ui && docker compose down 2>/dev/null || true
	@docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d
	@echo "Application is starting..."
	@echo "Backend will be available at http://localhost:8000"
	@echo "Frontend will be available at http://localhost:3000 (dev mode with hot-reload)"
	@echo "Database is running on port 5433"
	@echo ""
	@echo "Run 'make logs' to view container logs"

# Run Playwright E2E tests
# Note: This will skip building if images already exist.
# If you've made code changes, run 'make rebuild' first or 'make test-rebuild'
test:
	@echo "Running Playwright E2E tests..."
	@echo "Stopping any conflicting services..."
	@cd backend && docker compose down 2>/dev/null || true
	@cd ui && docker compose down 2>/dev/null || true
	@echo "Checking if Docker images exist..."
	@if ! docker images jobs-backend -q | grep -q .; then \
		echo "Backend image not found. Building images..."; \
		docker compose build; \
	elif ! docker images jobs-frontend -q | grep -q .; then \
		echo "Frontend image not found. Building images..."; \
		docker compose build; \
	else \
		echo "Docker images already exist. Skipping build."; \
		echo "If you've made code changes, run 'make rebuild' or 'make test-rebuild'"; \
	fi
	@echo "Ensuring application stack is running..."
	@docker compose up -d
	@echo "Running tests in Docker container..."
	@echo "Docker Compose will wait for all services to be healthy before starting tests..."
	@docker compose run --rm tests || (echo "Tests failed!" && exit 1)
	@echo "Tests completed successfully!"

# Rebuild images and run tests (use this after making code changes)
test-rebuild:
	@echo "Rebuilding Docker images and running tests..."
	docker compose build
	@$(MAKE) test

# Rebuild Docker images
rebuild:
	@echo "Rebuilding Docker images..."
	docker compose build

# Stop running Docker containers
stop:
	@echo "Stopping Docker containers..."
	docker compose stop

# Remove Docker volumes, networks, and containers for a clean slate
clean:
	@echo "Cleaning up Docker resources..."
	@echo "This will remove containers, volumes, and networks."
	@bash -c 'read -p "Are you sure? [y/N] " -r; \
	echo; \
	if [[ $$REPLY =~ ^[Yy]$$ ]]; then \
		docker compose down -v --remove-orphans; \
		echo "Cleanup complete."; \
	else \
		echo "Cleanup cancelled."; \
	fi'

# Force clean without confirmation (use with caution)
clean-force:
	@echo "Force cleaning Docker resources..."
	docker compose down -v --remove-orphans
	@echo "Cleanup complete."

# Restart the application stack
restart: stop up

# View logs from all containers
logs:
	docker compose logs -f

# View logs from a specific service (e.g., make logs-backend)
logs-backend:
	docker compose logs -f backend

logs-frontend:
	docker compose logs -f frontend

logs-db:
	docker compose logs -f db

# Check status of containers
status:
	docker compose ps

# Run Django migrations
migrate:
	@echo "Running Django migrations..."
	docker compose exec backend python manage.py migrate

# Create Django superuser
createsuperuser:
	docker compose exec backend python manage.py createsuperuser

# Access Django shell
shell:
	docker compose exec backend python manage.py shell

# Access database shell
dbshell:
	docker compose exec db psql -U postgres -d jobs_dashboard

# Install frontend dependencies
install-ui:
	cd ui && npm install

# Run tests in headed mode (visible browser)
test-headed:
	@echo "Running Playwright tests in headed mode..."
	cd ui && npm run test:headed

# Show Playwright test report
test-report:
	cd ui && npm run test:report

# Help command
help:
	@echo "Jobs Dashboard - Makefile Commands"
	@echo ""
	@echo "Main Commands:"
	@echo "  make build           - Build Docker images (production mode)"
	@echo "  make rebuild         - Rebuild Docker images (use after code changes)"
	@echo "  make build-dev       - Build Docker images (development mode)"
	@echo "  make up              - Start application stack (production - fast startup)"
	@echo "  make up-dev          - Start application stack (development - hot-reload)"
	@echo "  make test            - Run Playwright E2E tests (builds if needed)"
	@echo "  make test-rebuild    - Rebuild images and run tests (after code changes)"
	@echo "  make stop            - Stop running Docker containers"
	@echo "  make clean           - Remove Docker volumes/networks for clean slate"
	@echo ""
	@echo "Additional Commands:"
	@echo "  make clean-force     - Force clean without confirmation"
	@echo "  make restart         - Restart the application stack"
	@echo "  make logs            - View logs from all containers"
	@echo "  make logs-backend    - View backend logs"
	@echo "  make logs-frontend   - View frontend logs"
	@echo "  make logs-db         - View database logs"
	@echo "  make status          - Check status of containers"
	@echo "  make migrate         - Run Django migrations"
	@echo "  make createsuperuser - Create Django superuser"
	@echo "  make shell           - Access Django shell"
	@echo "  make dbshell         - Access PostgreSQL shell"
	@echo "  make install-ui      - Install frontend dependencies"
	@echo "  make test-headed     - Run tests in headed mode"
	@echo "  make test-report     - Show Playwright test report"
	@echo ""
	@echo "Quick Start (Production - Fast):"
	@echo "  1. make build"
	@echo "  2. make up"
	@echo "  3. make test"
	@echo ""
	@echo "Quick Start (Development - Hot Reload):"
	@echo "  1. make build-dev"
	@echo "  2. make up-dev"
