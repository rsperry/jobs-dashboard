# Job Management Dashboard UI

A production-ready React application for managing and monitoring jobs. Built with Next.js 14, TypeScript, and Material UI.

## Features

- ✅ **Job Management**: Create, update status, and delete jobs
- ✅ **Status History**: View complete status change history for each job
- ✅ **Real-time Updates**: Dynamic UI updates after operations with filter preservation
- ✅ **Multi-Status Filtering**: Filter by one or multiple statuses simultaneously
- ✅ **Advanced Filtering**: Filter by name, status, and date range
- ✅ **Sortable Columns**: Click column headers to sort by name, status, or created date
- ✅ **Pagination**: Handle large datasets efficiently
- ✅ **Status Management**: Update job status with visual indicators
- ✅ **Responsive Design**: Works on desktop and mobile devices
- ✅ **Type Safety**: Full TypeScript support
- ✅ **Error Handling**: Comprehensive error handling for API calls
- ✅ **Lazy Loading**: Optimized component loading
- ✅ **Docker Support**: Containerized deployment with production build
- ✅ **E2E Testing**: Comprehensive Playwright test coverage

## Technology Stack

- **Framework**: Next.js 14.2.33 (App Router)
- **Language**: TypeScript 5
- **UI Library**: Material UI (MUI) v5 with Emotion styling
- **Date Pickers**: MUI X Date Pickers with date-fns adapter
- **State Management**: React Context API
- **HTTP Client**: Axios
- **Date Handling**: date-fns
- **Testing**: Playwright 1.56.1
- **Containerization**: Docker & Docker Compose (multi-stage production build)

## Project Structure

```
ui/
├── src/
│   ├── app/                    # Next.js app router
│   │   ├── layout.tsx          # Root layout with theme
│   │   ├── page.tsx            # Main dashboard page
│   │   ├── theme.ts            # MUI theme configuration
│   │   └── globals.css         # Global styles
│   ├── components/             # React components
│   │   ├── JobForm.tsx         # Create job form
│   │   ├── JobsTable.tsx       # Jobs data table with sorting
│   │   ├── StatusSelector.tsx  # Status dropdown
│   │   ├── DeleteButton.tsx    # Delete confirmation dialog
│   │   ├── FilterBar.tsx       # Multi-select filter controls
│   │   ├── HistoryButton.tsx   # Status history modal
│   │   └── index.ts            # Component exports
│   ├── context/                # React Context
│   │   ├── JobsContext.tsx     # Jobs state management
│   │   └── index.ts
│   ├── hooks/                  # Custom React hooks
│   │   ├── useJobs.ts          # Jobs data fetching hook
│   │   └── index.ts
│   ├── services/               # API services
│   │   ├── job.service.ts      # Job API calls
│   │   └── index.ts
│   ├── lib/                    # Utilities
│   │   └── api-client.ts       # Axios instance & error handling
│   └── types/                  # TypeScript types
│       ├── job.types.ts        # Job-related types
│       └── index.ts
├── public/                     # Static assets
├── .env.example                # Environment variables template
├── docker-compose.yml          # Docker Compose configuration
├── Dockerfile                  # Docker image definition
├── next.config.js              # Next.js configuration
├── tsconfig.json               # TypeScript configuration
└── package.json                # Dependencies
```

## Prerequisites

- **Node.js**: 18.x or higher
- **npm**: 9.x or higher (or package manager of your choice)
- **Backend API**: Running at http://localhost:8000
- **Docker** (recommended): For full-stack deployment

## Quick Start

### Using the Root Makefile (Recommended)

From the project root directory:

```bash
# Build all services (backend, database, frontend)
make build

# Start all services
make up

# Run E2E tests
make test

# Stop all services
make stop

# Clean up
make clean
```

### Local Development (UI Only)

1. **Install dependencies**:
   ```bash
   cd ui
   npm install
   ```

2. **Configure environment variables**:
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and set the API URL:
   ```
   NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
   ```

3. **Run the development server**:
   ```bash
   npm run dev
   ```

4. **Open your browser**:
   Navigate to [http://localhost:3000](http://localhost:3000)

### Docker Deployment

The UI is deployed as part of the full-stack docker compose setup:

```bash
# From project root
docker compose up -d

# View logs
docker compose logs -f frontend

# Access the application
# UI: http://localhost:3000
# API: http://localhost:8000
```

## Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build production bundle
- `npm start` - Start production server
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript compiler check
- `npm test` - Run Playwright tests in headless mode
- `npm run test:ui` - Run Playwright tests with interactive UI
- `npm run test:headed` - Run Playwright tests in headed mode
- `npm run test:report` - Show Playwright test report

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_BASE_URL` | Backend API base URL | `http://localhost:8000` |

## API Integration

The application integrates with the Job Dashboard API. Ensure the backend is running before starting the UI.

### API Endpoints Used

- `GET /api/jobs/` - List jobs with pagination, filtering (multi-status), and sorting
- `POST /api/jobs/` - Create a new job
- `GET /api/jobs/{id}/` - Get job details with full status history
- `PATCH /api/jobs/{id}/` - Update job status
- `DELETE /api/jobs/{id}/` - Delete a job

## Features in Detail

### Job Creation
- Simple form with name input
- Client-side validation (name cannot be empty)
- Success/error notifications
- Automatic list refresh with current filters preserved

### Status History
- Click history icon (clock) on any job row
- View complete timeline of status changes
- Each status shows timestamp of change
- Color-coded status badges (PENDING, RUNNING, COMPLETED, FAILED)
- Modal dialog with scrollable history

### Job Status Management
- Dropdown selector with color-coded statuses:
  - 🟠 PENDING (Orange)
  - 🔵 RUNNING (Blue)
  - 🟢 COMPLETED (Green)
  - 🔴 FAILED (Red)
- Instant visual feedback
- Loading indicator during updates
- Automatically refreshes list with current filters after status change

### Sorting
- **Click Column Headers**: Sort by Name, Status, or Created At
- **Visual Indicators**: Arrow icons show active sort column and direction
- **Toggle Direction**: Click same column to toggle ascending/descending
- **Multi-field Sorting**: Backend supports multiple sort fields
- **Preserved on Operations**: Sort order maintained after creating/updating jobs

### Filtering
- **By Name**: Case-insensitive partial match with debounced input
- **By Status**: Multi-select dropdown - choose one or multiple statuses
  - Select multiple: PENDING + RUNNING shows jobs with either status
  - Visual chips display selected statuses
  - Clear all by clicking "Clear Filters"
- **By Date Range**: 
  - Created After date picker
  - Created Before date picker
  - Automatic ISO 8601 formatting
- **Clear Filters**: Reset all filters with one click

### Pagination
- Configurable page size (5, 10, 25, 50)
- Page navigation controls
- Total count display
- Maintains filters across pages

### Error Handling
- Network error detection
- API error message display
- User-friendly error notifications
- Graceful degradation

## Performance Optimizations

- **Lazy Loading**: Components loaded on-demand with React.lazy()
- **Code Splitting**: Automatic Next.js code splitting
- **Memoization**: React hooks optimization with useCallback
- **Production Build**: Next.js standalone output for minimal Docker image
- **Optimized Docker**: Multi-stage build (deps → builder → runner)
- **Fast Startup**: Production builds start in ~3-5 seconds

## Testing

The project includes comprehensive end-to-end tests using Playwright.

### Prerequisites

Before running tests:
1. All services running via `make up` or `docker compose up -d`
2. Backend API available at `http://localhost:8000`
3. Frontend available at `http://localhost:3000`

### Running Tests

```bash
# From project root - runs all tests
make test

# From ui directory
cd ui

# Install Playwright browsers (first time only)
npx playwright install chromium

# Run all tests headlessly (serial execution)
npm test

# Run tests with interactive UI
npm run test:ui

# Run tests in headed mode (see browser)
npm run test:headed

# View test report
npm run test:report
```

### Test Coverage

1. **Job Creation Test**: Creates job and verifies PENDING status
2. **Name Filter Test**: Tests filtering by name with unique timestamp
3. **Job Deletion Test**: Deletes job and confirms removal
4. **Status Change Test**: Tests changing status through multiple transitions (PENDING → RUNNING → COMPLETED → FAILED)
5. **Status History Test**: Creates job with multiple status changes, opens history modal, and verifies all status changes are displayed with accurate timestamps

All tests include proper cleanup to avoid database pollution.

### Test Configuration

- **Serial Execution**: Tests run one at a time (1 worker)
- **Retry Logic**: Failed tests retry once
- **Timeouts**: Increased for reliability
- **No Race Conditions**: Proper waits instead of fixed timeouts

### Writing New Tests

Tests are located in the `tests/` directory:

```typescript
import { test, expect } from '@playwright/test';

test('your test name', async ({ page }) => {
  await page.goto('/');
  // Your test code here
});
```

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Troubleshooting

### Port Already in Use
```bash
# Stop existing services
docker compose down

# Or use different port (edit docker-compose.yml)
docker compose up -d
```

### API Connection Issues
- Verify backend is running: `docker compose ps`
- Check backend logs: `docker compose logs backend`
- Verify CORS settings in backend allow `http://localhost:3000`
- Verify `NEXT_PUBLIC_API_BASE_URL=http://localhost:8000` in `.env`

### Frontend Not Loading
```bash
# Check frontend logs
docker compose logs frontend

# Rebuild frontend
docker compose up --build frontend

# Check if port 3000 is available
lsof -i :3000
```

### Tests Failing
- Ensure all services are running: `docker compose ps`
- Check services are healthy: `docker compose ps` (look for "Up (healthy)")
- Wait for frontend to be ready before running tests
- Run tests with UI to see what's happening: `npm run test:ui`

### Build Issues
The production Docker setup uses a multi-stage build with Next.js standalone output:
```bash
# If build fails, check logs
docker compose logs frontend

# Try rebuilding from scratch
docker compose down
docker compose build --no-cache frontend
docker compose up -d
```

## Manual Testing Checklist

1. **Create Job**:
   - ✓ Enter job name and click "Add Job"
   - ✓ Verify job appears in table with PENDING status
   - ✓ Check validation for empty name
   - ✓ Verify table maintains current page/filters

2. **View Status History**:
   - ✓ Click history icon (clock) on any job
   - ✓ Verify modal shows all status changes
   - ✓ Check timestamps are formatted correctly
   - ✓ Verify statuses are color-coded

3. **Update Status**:
   - ✓ Select different status from dropdown
   - ✓ Verify color changes immediately
   - ✓ Verify status persists after page refresh
   - ✓ Check history modal shows new status entry
   - ✓ If filtering by status, job disappears if it no longer matches

4. **Sort Columns**:
   - ✓ Click Name header - verify alphabetical sort
   - ✓ Click again - verify reverse alphabetical
   - ✓ Click Status header - verify status order
   - ✓ Click Created At header - verify date sort
   - ✓ Verify arrow indicators show active column

5. **Filter Jobs**:
   - ✓ Type in name filter - verify debounced filtering
   - ✓ Select single status - verify filtering works
   - ✓ Select multiple statuses - verify OR logic
   - ✓ Select date range - verify date filtering
   - ✓ Combine multiple filters - verify AND logic
   - ✓ Click "Clear Filters" - verify reset

6. **Pagination**:
   - ✓ Navigate between pages
   - ✓ Change page size (5, 10, 25, 50)
   - ✓ Verify correct data displayed per page
   - ✓ Verify filters maintained across pages

7. **Delete Job**:
   - ✓ Click delete button (trash icon)
   - ✓ Verify confirmation dialog appears
   - ✓ Confirm deletion
   - ✓ Verify job removed from list
   - ✓ Verify total count updates

## Production Deployment

The UI uses Next.js standalone output for optimized production deployment.

### Docker Production Build

Production deployment is handled by the root docker-compose.yml:

```bash
# From project root
make build
make up

# Or directly
docker compose up -d
```

The Dockerfile uses a multi-stage build:
1. **deps**: Install dependencies
2. **builder**: Build Next.js standalone output  
3. **runner**: Minimal runtime image with only necessary files

### Environment-Specific Configuration

Create environment-specific files:

```bash
# Development (.env.local)
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000

# Staging (.env.staging)
NEXT_PUBLIC_API_BASE_URL=https://staging-api.example.com

# Production (.env.production)
NEXT_PUBLIC_API_BASE_URL=https://api.example.com
```

### Build Metrics

- **Image Size**: ~150MB (production, multi-stage build)
- **Startup Time**: ~3-5 seconds
- **Build Time**: ~60-90 seconds (with cache)

## Key Technologies Explained

### Next.js App Router
- File-based routing with `app/` directory
- Server and client components
- Built-in optimization and code splitting
- Standalone output for minimal deployment

### Material UI Integration
- Custom theme in `app/theme.ts`
- Emotion styling engine
- Responsive breakpoints
- MUI X Date Pickers for date selection

### State Management
- React Context API for global state
- Custom `useJobs` hook for data operations
- Automatic filter preservation across operations

### Type Safety
- Full TypeScript coverage
- Strict type checking enabled
- API response types defined
- Component prop types enforced

## License

MIT License - Created for demonstration purposes.

## Additional Resources

- **Backend API Docs**: See `/backend/API.md` for complete API documentation
- **Backend README**: See `/backend/README.md` for backend architecture
- **Root README**: See `/README.md` for full-stack overview
- **Playwright Docs**: [https://playwright.dev](https://playwright.dev)
- **Next.js Docs**: [https://nextjs.org/docs](https://nextjs.org/docs)
- **MUI Docs**: [https://mui.com](https://mui.com)
