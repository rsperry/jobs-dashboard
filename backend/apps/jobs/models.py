"""Job and JobStatus models for tracking job execution."""

from typing import Optional

from django.db import models
from django.utils import timezone


class Job(models.Model):
    """
    Represents a job in the dashboard.

    Attributes:
        id: Primary key (automatically generated)
        name: Job name (e.g., "Fluid Dynamics Simulation", "ML Model Training")
        created_at: Timestamp when the job was created
        updated_at: Timestamp of last update
    """

    id = models.AutoField(primary_key=True)
    name = models.CharField(max_length=200, default="Untitled Job")
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        """Model metadata."""

        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["-created_at"]),
        ]

    def __str__(self) -> str:
        """Return string representation of the job."""
        return self.name

    @property
    def current_status(self) -> Optional[str]:
        """
        Get the current status of the job.

        Returns:
            The latest status_type or None if no status exists
        """
        # Check if we have prefetched data to avoid N+1 queries
        if hasattr(self, '_prefetched_latest_status'):
            latest_status = self._prefetched_latest_status[0] if self._prefetched_latest_status else None
        else:
            latest_status = self.statuses.order_by("-timestamp").first() # type: ignore
        return latest_status.status_type if latest_status else None


class JobStatus(models.Model):
    """
    Represents a status entry for a job.

    Attributes:
        id: Primary key (automatically generated)
        job: Foreign key to the Job model
        status_type: The type of status (PENDING, RUNNING, COMPLETED, FAILED)
        timestamp: When this status was recorded
    """

    class StatusType(models.TextChoices):
        """Status type enumeration."""

        PENDING = "PENDING", "Pending"
        RUNNING = "RUNNING", "Running"
        COMPLETED = "COMPLETED", "Completed"
        FAILED = "FAILED", "Failed"

    id = models.AutoField(primary_key=True)
    job = models.ForeignKey(
        Job, on_delete=models.CASCADE, related_name="statuses"
    )
    status_type = models.CharField(
        max_length=20, 
        choices=StatusType.choices, 
        default=StatusType.PENDING
    )
    timestamp = models.DateTimeField(default=timezone.now)

    class Meta:
        """Model metadata."""

        ordering = ["-timestamp"]
        indexes = [
            models.Index(fields=["job", "-timestamp"]),
            models.Index(fields=["status_type"]),
        ]
        verbose_name_plural = "Job statuses"

    def __str__(self) -> str:
        """Return string representation of the job status."""
        return f"{self.job.name} - {self.status_type} at {self.timestamp}"
