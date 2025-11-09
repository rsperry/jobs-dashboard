"""Admin configuration for jobs app."""

from django.contrib import admin

from .models import Job, JobStatus


class JobStatusInline(admin.TabularInline):
    """Inline admin for JobStatus."""

    model = JobStatus
    extra = 0
    readonly_fields = ["status_type", "timestamp"]
    can_delete = False
    ordering = ["-timestamp"]

    def has_add_permission(self, request, obj=None):
        """Prevent adding statuses directly in admin."""
        return False


@admin.register(Job)
class JobAdmin(admin.ModelAdmin):
    """Admin interface for Job model."""

    list_display = ["name", "current_status", "created_at", "updated_at"]
    list_filter = ["created_at"]
    search_fields = ["name"]
    ordering = ["-created_at"]
    date_hierarchy = "created_at"
    inlines = [JobStatusInline]

    fieldsets = (
        (
            "Job Information",
            {
                "fields": ("name",),
            },
        ),
        (
            "Timestamps",
            {
                "fields": ("created_at", "updated_at"),
                "classes": ("collapse",),
            },
        ),
    )

    readonly_fields = ["created_at", "updated_at"]

    def current_status(self, obj):
        """Display current status in list view."""
        return obj.current_status or "No status"

    current_status.short_description = "Current Status"


@admin.register(JobStatus)
class JobStatusAdmin(admin.ModelAdmin):
    """Admin interface for JobStatus model."""

    list_display = ["job", "status_type", "timestamp"]
    list_filter = ["status_type", "timestamp"]
    search_fields = ["job__name"]
    ordering = ["-timestamp"]
    date_hierarchy = "timestamp"

    fieldsets = (
        (
            "Status Information",
            {
                "fields": ("job", "status_type", "timestamp"),
            },
        ),
    )

    readonly_fields = ["timestamp"]
