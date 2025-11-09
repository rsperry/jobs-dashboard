"""API views for jobs app."""

from django.db.models import OuterRef, Prefetch, Subquery
from rest_framework import status, viewsets
from rest_framework.pagination import PageNumberPagination
from rest_framework.request import Request
from rest_framework.response import Response

from .models import Job, JobStatus
from .serializers import JobDetailSerializer, JobSerializer, JobUpdateSerializer
from .services import JobService


class JobPagination(PageNumberPagination):
    """Pagination class for Job list endpoint."""

    page_size = 10
    page_size_query_param = "page_size"
    max_page_size = 100


class JobViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Job model.

    Provides CRUD operations for job management with automatic status tracking.

    Endpoints:
        - GET /api/jobs/: List all jobs with current status (supports filtering and pagination)
        - POST /api/jobs/: Create a new job (auto-creates PENDING status)
        - GET /api/jobs/<id>/: Retrieve a specific job with all statuses
        - PATCH /api/jobs/<id>/: Update job status (creates new JobStatus entry)
        - DELETE /api/jobs/<id>/: Delete a job and all associated statuses
    """

    queryset = Job.objects.all()
    serializer_class = JobSerializer
    pagination_class = JobPagination

    def get_serializer_class(self):
        """
        Return appropriate serializer class based on action.

        Returns:
            JobDetailSerializer for retrieve, JobSerializer for list/create
        """
        if self.action == "retrieve":
            return JobDetailSerializer
        elif self.action == "partial_update":
            return JobUpdateSerializer
        return JobSerializer

    def list(self, request: Request, *args, **kwargs) -> Response:
        """
        List all jobs with their current status.

        Query parameters:
            - name: Filter by job name (case-insensitive contains)
            - status: Filter by current status. Supports multiple values separated by comma.
                     Valid values: PENDING, RUNNING, COMPLETED, FAILED
                     Examples: status=PENDING or status=PENDING,RUNNING
            - created_after: Filter jobs created after this datetime (ISO 8601 format)
            - created_before: Filter jobs created before this datetime (ISO 8601 format)
            - ordering: Sort by field(s). Prefix with '-' for descending order.
                       Valid values: name, -name, status, -status, created_at, -created_at
                       Multiple values can be comma-separated (e.g., "-created_at,name")
            - page: Page number (default: 1)
            - page_size: Number of results per page (default: 10, max: 100)

        Returns:
            Response with paginated list of jobs including current_status field
        """
        # Start with base queryset
        queryset = Job.objects.all()
        
        # Track if we need to annotate latest_status_type
        needs_status_annotation = False
        status_filter = request.query_params.get("status")
        ordering_param = request.query_params.get("ordering", "-created_at")

        # Filter by name (case-insensitive contains)
        name_filter = request.query_params.get("name")
        if name_filter:
            queryset = queryset.filter(name__icontains=name_filter)

        # Filter by created_at >= created_after
        created_after = request.query_params.get("created_after")
        if created_after:
            queryset = queryset.filter(created_at__gte=created_after)

        # Filter by created_at <= created_before
        created_before = request.query_params.get("created_before")
        if created_before:
            queryset = queryset.filter(created_at__lte=created_before)

        # Check if we need status annotation for filtering or ordering
        if status_filter:
            needs_status_annotation = True
        
        if ordering_param:
            order_fields = [field.strip() for field in ordering_param.split(",")]
            for field in order_fields:
                field_name = field[1:] if field.startswith('-') else field
                if field_name == 'status':
                    needs_status_annotation = True
                    break

        # Add status annotation once if needed (avoid duplicate subqueries)
        if needs_status_annotation:
            latest_status = JobStatus.objects.filter(
                job=OuterRef('pk')
            ).order_by('-timestamp').values('status_type')[:1]
            
            queryset = queryset.annotate(
                latest_status_type=Subquery(latest_status)
            )

        # Filter by status (supports multiple statuses separated by comma)
        if status_filter:
            # Split by comma to support multiple statuses
            status_list = [s.strip().upper() for s in status_filter.split(",")]
            queryset = queryset.filter(latest_status_type__in=status_list)

        # Apply ordering
        if ordering_param:
            # Split by comma to support multiple orderings
            order_fields = [field.strip() for field in ordering_param.split(",")]
            valid_fields = []
            
            for field in order_fields:
                # Check if field starts with '-' for descending order
                is_descending = field.startswith('-')
                field_name = field[1:] if is_descending else field
                
                # Validate field name
                if field_name in ['name', 'created_at']:
                    valid_fields.append(field)
                elif field_name == 'status':
                    # Use the annotated field for ordering
                    valid_fields.append('-latest_status_type' if is_descending else 'latest_status_type')
            
            if valid_fields:
                queryset = queryset.order_by(*valid_fields)
            else:
                # Default ordering if no valid fields
                queryset = queryset.order_by("-created_at")
        else:
            # Default ordering
            queryset = queryset.order_by("-created_at")

        # Optimize: Only select needed fields for list view
        queryset = queryset.only('id', 'name', 'created_at', 'updated_at')
        
        # Optimize: Prefetch only the latest status for each job to avoid N+1 queries
        latest_status_prefetch = Prefetch(
            'statuses',
            queryset=JobStatus.objects.order_by('-timestamp')[:1],
            to_attr='_prefetched_latest_status'
        )
        queryset = queryset.prefetch_related(latest_status_prefetch)

        # Paginate results
        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)

        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)

    def create(self, request: Request, *args, **kwargs) -> Response:
        """
        Create a new job.

        Automatically creates an initial JobStatus entry with status_type=PENDING.

        Request body:
            {
                "name": "Job name"
            }

        Returns:
            Response with created job data
        """
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        # Create job with initial PENDING status
        job = JobService.create_job(name=serializer.validated_data["name"])

        # Return created job
        response_serializer = self.get_serializer(job)
        return Response(
            response_serializer.data,
            status=status.HTTP_201_CREATED
        )

    def retrieve(self, request: Request, *args, **kwargs) -> Response:
        """
        Retrieve a specific job with all status history.

        Returns:
            Response with job data including all JobStatus entries
        """
        # Optimize: Prefetch all statuses for detail view
        job = self.get_queryset().prefetch_related('statuses').get(pk=self.kwargs['pk'])
        serializer = self.get_serializer(job)
        return Response(serializer.data)

    def partial_update(self, request: Request, *args, **kwargs) -> Response:
        """
        Update a job's status.

        Creates a new JobStatus entry with the provided status_type.

        Request body:
            {
                "status_type": "RUNNING" | "COMPLETED" | "FAILED" | "PENDING"
            }

        Returns:
            Response with updated job data
        """
        job = self.get_object()
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        # Create new status entry
        JobService.update_job_status(
            job=job,
            status_type=serializer.validated_data["status_type"]
        )

        # Return updated job with all statuses
        response_serializer = JobDetailSerializer(job)
        return Response(response_serializer.data)

    def update(self, request: Request, *args, **kwargs) -> Response:
        """
        Full update not supported. Use PATCH instead.

        Returns:
            405 Method Not Allowed
        """
        return Response(
            {"detail": "Method not allowed. Use PATCH to update job status."},
            status=status.HTTP_405_METHOD_NOT_ALLOWED
        )

    def destroy(self, request: Request, *args, **kwargs) -> Response:
        """
        Delete a job.

        All associated JobStatus entries are automatically deleted (CASCADE).

        Returns:
            204 No Content
        """
        job = self.get_object()
        JobService.delete_job(job)
        return Response(status=status.HTTP_204_NO_CONTENT)
