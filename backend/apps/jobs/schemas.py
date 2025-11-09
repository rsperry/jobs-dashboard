"""Pydantic schemas for job validation."""

from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, Field, field_validator


class JobCreateSchema(BaseModel):
    """Schema for creating a new job."""

    name: str = Field(..., min_length=1, max_length=200, description="Job name")

    @field_validator("name")
    @classmethod
    def validate_name(cls, v: str) -> str:
        """Ensure name is not just whitespace."""
        if not v.strip():
            raise ValueError("Job name cannot be empty or just whitespace")
        return v.strip()


class JobStatusCreateSchema(BaseModel):
    """Schema for creating a job status."""

    status_type: str = Field(
        ...,
        description="Status type: PENDING, RUNNING, COMPLETED, or FAILED"
    )

    @field_validator("status_type")
    @classmethod
    def validate_status_type(cls, v: str) -> str:
        """Ensure status_type is valid."""
        valid_statuses = ["PENDING", "RUNNING", "COMPLETED", "FAILED"]
        if v not in valid_statuses:
            raise ValueError(
                f"Invalid status type. Must be one of: {', '.join(valid_statuses)}"
            )
        return v


class JobStatusResponseSchema(BaseModel):
    """Schema for job status response."""

    id: int
    job_id: int
    status_type: str
    timestamp: datetime

    class Config:
        """Pydantic configuration."""

        from_attributes = True


class JobResponseSchema(BaseModel):
    """Schema for job response."""

    id: int
    name: str
    created_at: datetime
    updated_at: datetime
    current_status: Optional[str]

    class Config:
        """Pydantic configuration."""

        from_attributes = True


class JobDetailResponseSchema(BaseModel):
    """Schema for detailed job response with status history."""

    id: int
    name: str
    created_at: datetime
    updated_at: datetime
    current_status: Optional[str]
    statuses: List[JobStatusResponseSchema]

    class Config:
        """Pydantic configuration."""

        from_attributes = True
