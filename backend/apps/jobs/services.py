"""Business logic services for jobs app."""

from typing import Dict, Optional

from django.db import transaction
from django.db.models import QuerySet

from .models import Job, JobStatus


class JobService:
    """Service class for job-related business logic."""

    @staticmethod
    def get_all_jobs() -> QuerySet[Job]:
        """
        Retrieve all jobs.

        Returns:
            QuerySet of Job objects
        """
        return Job.objects.all()

    @staticmethod
    def get_job_by_id(job_id: int) -> Optional[Job]:
        """
        Retrieve a job by ID.

        Args:
            job_id: ID of the job to retrieve

        Returns:
            Job object or None if not found
        """
        try:
            return Job.objects.get(id=job_id)
        except Job.DoesNotExist:
            return None

    @staticmethod
    @transaction.atomic
    def create_job(name: str) -> Job:
        """
        Create a new job with an initial PENDING status.

        Args:
            name: Name of the job

        Returns:
            Created Job object
        """
        job = Job.objects.create(name=name)
        # Automatically create initial PENDING status
        JobStatus.objects.create(
            job=job,
            status_type=JobStatus.StatusType.PENDING
        )
        return job

    @staticmethod
    @transaction.atomic
    def update_job_status(job: Job, status_type: str) -> JobStatus:
        """
        Update a job's status by creating a new JobStatus entry.

        Args:
            job: Job instance to update
            status_type: New status type

        Returns:
            Created JobStatus object
        """
        job_status = JobStatus.objects.create(
            job=job,
            status_type=status_type
        )
        # Update the job's updated_at timestamp
        job.save(update_fields=["updated_at"])
        return job_status

    @staticmethod
    def delete_job(job: Job) -> None:
        """
        Delete a job and all associated JobStatus entries.

        Args:
            job: Job instance to delete

        Note:
            Django's CASCADE on_delete handles deletion of JobStatus entries automatically
        """
        job.delete()

    @staticmethod
    def get_job_statuses(job: Job) -> QuerySet[JobStatus]:
        """
        Get all status entries for a job.

        Args:
            job: Job instance

        Returns:
            QuerySet of JobStatus objects ordered by timestamp (newest first)
        """
        return job.statuses.all()

    @staticmethod
    def get_jobs_by_status(status_type: str) -> QuerySet[Job]:
        """
        Get jobs filtered by their current status.

        Args:
            status_type: Status type to filter by

        Returns:
            QuerySet of Job objects
        """
        # Get jobs where the latest status matches the given type
        jobs_with_status = []
        for job in Job.objects.all():
            if job.current_status == status_type:
                jobs_with_status.append(job.id)
        
        return Job.objects.filter(id__in=jobs_with_status)
