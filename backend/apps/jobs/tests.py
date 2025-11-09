"""Unit tests for jobs app."""

import pytest
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient

from apps.jobs.models import Job, JobStatus
from apps.jobs.services import JobService


@pytest.fixture
def api_client():
    """Fixture for API client."""
    return APIClient()


@pytest.fixture
def sample_job_data():
    """Fixture for sample job data."""
    return {
        "name": "Fluid Dynamics Simulation",
    }


@pytest.fixture
def sample_job():
    """Fixture for creating a sample job with initial status."""
    job = Job.objects.create(name="ML Model Training")
    JobStatus.objects.create(job=job, status_type=JobStatus.StatusType.PENDING)
    return job


@pytest.mark.django_db
class TestJobModel:
    """Tests for Job model."""

    def test_create_job(self, sample_job_data):
        """Test creating a job."""
        job = Job.objects.create(**sample_job_data)
        assert job.id is not None
        assert job.name == sample_job_data["name"]

    def test_job_str_representation(self, sample_job_data):
        """Test string representation of job."""
        job = Job.objects.create(**sample_job_data)
        assert str(job) == sample_job_data["name"]

    def test_current_status_property(self):
        """Test current_status property."""
        job = Job.objects.create(name="Test Job")
        assert job.current_status is None
        
        # Add a status
        JobStatus.objects.create(job=job, status_type=JobStatus.StatusType.PENDING)
        assert job.current_status == "PENDING"
        
        # Add another status
        JobStatus.objects.create(job=job, status_type=JobStatus.StatusType.RUNNING)
        assert job.current_status == "RUNNING"


@pytest.mark.django_db
class TestJobStatusModel:
    """Tests for JobStatus model."""

    def test_create_job_status(self, sample_job):
        """Test creating a job status."""
        job_status = JobStatus.objects.create(
            job=sample_job,
            status_type=JobStatus.StatusType.RUNNING
        )
        assert job_status.id is not None
        assert job_status.job == sample_job
        assert job_status.status_type == "RUNNING"

    def test_job_status_str_representation(self, sample_job):
        """Test string representation of job status."""
        job_status = JobStatus.objects.create(
            job=sample_job,
            status_type=JobStatus.StatusType.COMPLETED
        )
        assert sample_job.name in str(job_status)
        assert "COMPLETED" in str(job_status)


@pytest.mark.django_db
class TestJobService:
    """Tests for JobService."""

    def test_get_all_jobs(self):
        """Test getting all jobs."""
        JobService.create_job(name="Test Job 1")
        JobService.create_job(name="Test Job 2")
        jobs = JobService.get_all_jobs()
        assert jobs.count() == 2

    def test_create_job_with_initial_status(self):
        """Test creating a job automatically creates PENDING status."""
        job = JobService.create_job(name="Test Job")
        assert job.id is not None
        assert job.name == "Test Job"
        assert job.current_status == "PENDING"
        assert job.statuses.count() == 1 # type: ignore

    def test_get_job_by_id(self):
        """Test getting job by ID."""
        job = JobService.create_job(name="Test Job")
        retrieved_job = JobService.get_job_by_id(job.id)
        assert retrieved_job is not None
        assert retrieved_job.id == job.id

    def test_update_job_status(self, sample_job):
        """Test updating job status creates new status entry."""
        initial_count = sample_job.statuses.count()
        
        job_status = JobService.update_job_status(
            sample_job, 
            JobStatus.StatusType.RUNNING
        )
        
        assert job_status.status_type == "RUNNING"
        assert sample_job.statuses.count() == initial_count + 1
        assert sample_job.current_status == "RUNNING"

    def test_delete_job(self):
        """Test deleting a job."""
        job = JobService.create_job(name="Test Job")
        job_id = job.id
        
        JobService.delete_job(job)
        
        assert JobService.get_job_by_id(job_id) is None
        assert JobStatus.objects.filter(job_id=job_id).count() == 0

    def test_get_jobs_by_status(self):
        """Test filtering jobs by status."""
        job1 = JobService.create_job(name="Job 1")
        job2 = JobService.create_job(name="Job 2")
        
        JobService.update_job_status(job2, JobStatus.StatusType.RUNNING)
        
        pending_jobs = JobService.get_jobs_by_status("PENDING")
        running_jobs = JobService.get_jobs_by_status("RUNNING")
        
        assert job1 in pending_jobs
        assert job2 in running_jobs
        assert pending_jobs.count() == 1
        assert running_jobs.count() == 1


@pytest.mark.django_db
class TestJobViewSet:
    """Tests for JobViewSet."""

    def test_list_jobs(self, api_client):
        """Test listing jobs with current status."""
        JobService.create_job(name="Test Job 1")
        JobService.create_job(name="Test Job 2")
        
        url = reverse("job-list")
        response = api_client.get(url)
        
        assert response.status_code == status.HTTP_200_OK
        assert len(response.data) == 2
        assert "current_status" in response.data[0]

    def test_create_job(self, api_client):
        """Test creating a job via API."""
        url = reverse("job-list")
        data = {"name": "New Test Job"}
        response = api_client.post(url, data, format="json")
        
        assert response.status_code == status.HTTP_201_CREATED
        assert response.data["name"] == "New Test Job"
        assert response.data["current_status"] == "PENDING"
        
        # Verify job was created in database
        job = Job.objects.get(id=response.data["id"])
        assert job.statuses.count() == 1 # type: ignore

    def test_retrieve_job(self, api_client, sample_job):
        """Test retrieving a specific job with status history."""
        url = reverse("job-detail", kwargs={"pk": sample_job.id})
        response = api_client.get(url)
        
        assert response.status_code == status.HTTP_200_OK
        assert response.data["id"] == sample_job.id
        assert response.data["name"] == sample_job.name
        assert "statuses" in response.data
        assert len(response.data["statuses"]) == 1

    def test_update_job_status(self, api_client, sample_job):
        """Test updating a job's status via PATCH."""
        url = reverse("job-detail", kwargs={"pk": sample_job.id})
        update_data = {"status_type": "RUNNING"}
        response = api_client.patch(url, update_data, format="json")
        
        assert response.status_code == status.HTTP_200_OK
        assert response.data["current_status"] == "RUNNING"
        assert len(response.data["statuses"]) == 2

    def test_update_job_invalid_status(self, api_client, sample_job):
        """Test updating with invalid status returns error."""
        url = reverse("job-detail", kwargs={"pk": sample_job.id})
        update_data = {"status_type": "INVALID_STATUS"}
        response = api_client.patch(url, update_data, format="json")
        
        assert response.status_code == status.HTTP_400_BAD_REQUEST

    def test_full_update_not_allowed(self, api_client, sample_job):
        """Test that full PUT update is not allowed."""
        url = reverse("job-detail", kwargs={"pk": sample_job.id})
        data = {"name": "Updated Name"}
        response = api_client.put(url, data, format="json")
        
        assert response.status_code == status.HTTP_405_METHOD_NOT_ALLOWED

    def test_delete_job(self, api_client, sample_job):
        """Test deleting a job and its statuses."""
        job_id = sample_job.id
        url = reverse("job-detail", kwargs={"pk": job_id})
        response = api_client.delete(url)
        
        assert response.status_code == status.HTTP_204_NO_CONTENT
        assert Job.objects.filter(id=job_id).count() == 0
        assert JobStatus.objects.filter(job_id=job_id).count() == 0

    def test_job_status_cascade_delete(self):
        """Test that deleting a job cascades to its statuses."""
        job = JobService.create_job(name="Test Job")
        JobService.update_job_status(job, JobStatus.StatusType.RUNNING)
        JobService.update_job_status(job, JobStatus.StatusType.COMPLETED)
        
        job_id = job.id
        assert JobStatus.objects.filter(job_id=job_id).count() == 3
        
        job.delete()
        
        assert JobStatus.objects.filter(job_id=job_id).count() == 0
