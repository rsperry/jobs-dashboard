"""DRF serializers for Job and JobStatus models."""

from rest_framework import serializers

from .models import Job, JobStatus


class JobStatusSerializer(serializers.ModelSerializer):
    """Serializer for JobStatus model."""

    class Meta:
        """Serializer metadata."""

        model = JobStatus
        fields = ["id", "job", "status_type", "timestamp"]
        read_only_fields = ["id", "timestamp"]


class JobSerializer(serializers.ModelSerializer):
    """Serializer for Job model."""

    current_status = serializers.ReadOnlyField()

    class Meta:
        """Serializer metadata."""

        model = Job
        fields = ["id", "name", "created_at", "updated_at", "current_status"]
        read_only_fields = ["id", "created_at", "updated_at", "current_status"]


class JobDetailSerializer(serializers.ModelSerializer):
    """Detailed serializer for Job model including all statuses."""

    statuses = JobStatusSerializer(many=True, read_only=True)
    current_status = serializers.ReadOnlyField()

    class Meta:
        """Serializer metadata."""

        model = Job
        fields = ["id", "name", "created_at", "updated_at", "current_status", "statuses"]
        read_only_fields = ["id", "created_at", "updated_at", "current_status", "statuses"]


class JobUpdateSerializer(serializers.Serializer):
    """Serializer for updating job status via PATCH."""

    status_type = serializers.ChoiceField(
        choices=JobStatus.StatusType.choices,
        required=True,
        help_text="New status type for the job"
    )

    def validate_status_type(self, value):
        """Validate status_type is a valid choice."""
        if value not in dict(JobStatus.StatusType.choices):
            raise serializers.ValidationError("Invalid status type.")
        return value
