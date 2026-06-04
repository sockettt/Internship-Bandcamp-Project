from music.models import Track
import uuid
from django.db import models
class ProcessingJob(models.Model):
    JOB_TYPE_CHOICES = [
        ('transcode', 'Transcode'),
        ('metadata_extraction', 'Metadata Extraction'),
        ('waveform_generation', 'Waveform Generation'),
    ]
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('processing', 'Processing'),
        ('completed', 'Completed'),
        ('failed', 'Failed'),
        ('retrying', 'Retrying'),
    ]
    processing_job_id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )
    track = models.ForeignKey(
        Track,
        on_delete=models.CASCADE,
        related_name='processing_jobs'
    )
    job_type = models.CharField(
        max_length=50,
        choices=JOB_TYPE_CHOICES
    )
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='pending'
    )
    progress_percentage = models.PositiveIntegerField(
        default=0
    )
    retry_count = models.PositiveIntegerField(
        default=0
    )
    started_at = models.DateTimeField(
        null=True,
        blank=True
    )
    completed_at = models.DateTimeField(
        null=True,
        blank=True
    )
    error_message = models.TextField(
        null=True,
        blank=True
    )
    celery_task_id = models.CharField(
        max_length=255,
        unique=True,
        null=True,
        blank=True
    )
    worker_name = models.CharField(
        max_length=255,
        null=True,
        blank=True
    )
    logs = models.JSONField(
        null=True,
        blank=True
    )
    created_at = models.DateTimeField(
        auto_now_add=True
    )
    def __str__(self):
        return f"{self.track.title} - {self.job_type}"