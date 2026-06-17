from celery import shared_task
from music.models import Track
from processing.models import ProcessingJob
from mutagen import File
from .waveform import generate_waveform
import subprocess
from django.utils import timezone
import socket
@shared_task
def process_track_upload(track_id):
    try:
        track = Track.objects.get(
            track_id=track_id
        )

        task_id = getattr(
            process_track_upload.request,
            "id",
            None
        )
        # METADATA EXTRACTION JOB
        job = ProcessingJob.objects.create(
            track=track,
            job_type='metadata_extraction',
            status='processing',
            progress_percentage=0,
            started_at=timezone.now(),
            celery_task_id=task_id,
            worker_name=socket.gethostname(),
            logs=["Metadata extraction started"]
        )
        audio_path = track.audio_file.path
        # EXTRACT DURATION
        metadata = File(audio_path)
        duration_seconds = int(
            metadata.info.length
        )
        track.duration_seconds = duration_seconds
        track.save()
        job.progress_percentage = 40
        job.logs = [
            "Metadata extraction started",
            "Duration extracted successfully"
        ]
        job.save()
        # EXTRACT METADATA
        metadata = File(audio_path)
        print(metadata)
        job.progress_percentage = 70
        job.logs = [
            "Metadata extraction started",
            "Duration extracted successfully",
            "Metadata extracted successfully"
        ]
        job.save()
        # TRANSCODE JOB
        transcode_job = ProcessingJob.objects.create(
            track=track,
            job_type='transcode',
            status='processing',
            progress_percentage=0,
            started_at=timezone.now(),
            celery_task_id=(
                f"{task_id}-transcode"
                if task_id else None
            ),
            worker_name=socket.gethostname(),
            logs=["Transcoding started"]
        )
        output_path = audio_path.replace(
            '.mp3',
            '_stream.mp3'
        )
        ffmpeg_command = [
            'ffmpeg',
            '-i',
            audio_path,
            '-b:a',
            '128k',
            output_path
        ]
        subprocess.run(
            ffmpeg_command,
            check=True
        )
        transcode_job.progress_percentage = 70
        transcode_job.logs = [
            "Transcoding started",
            "FFmpeg transcoding completed"
        ]
        transcode_job.save()
        # GENERATE WAVEFORM
        waveform = generate_waveform(
            output_path
        )
        track.waveform_data = waveform
        track.save()
        # COMPLETE TRANSCODE JOB
        transcode_job.progress_percentage = 100
        transcode_job.status = 'completed'
        transcode_job.completed_at = timezone.now()

        transcode_job.logs = [
            "Transcoding started",
            "FFmpeg transcoding completed",
            "Waveform generated",
            "Transcoding completed"
        ]

        transcode_job.save()
        # COMPLETE METADATA JOB
        job.progress_percentage = 100
        job.status = 'completed'
        job.completed_at = timezone.now()

        job.logs = [
            "Metadata extraction started",
            "Duration extracted successfully",
            "Metadata extracted successfully",
            "Metadata extraction completed"
        ]

        job.save()
        return (
            f"Processing completed for {track.title}"
        )
    except Exception as e:
        try:

            job.status = "failed"
            job.error_message = str(e)
            job.completed_at = timezone.now()

            job.logs = [
                "Job failed"
            ]

            job.save()

        except:
            pass

        return str(e)