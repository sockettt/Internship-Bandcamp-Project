from django.db import models
from django.utils.text import slugify
import uuid
from accounts.models import ArtistProfile, User
from django.contrib.auth import get_user_model
User = get_user_model()

class Genre(models.Model):
    genre_id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )
    name = models.CharField(
        max_length=100,
        unique=True
    )
    slug = models.SlugField(
        max_length=120,
        unique=True,
        blank=True
    )
    created_at = models.DateTimeField(
        auto_now_add=True
    )
    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)
    def __str__(self):
        return self.name

class Release(models.Model):
    RELEASE_TYPE_CHOICES = [
        ('album', 'Album'),
        ('ep', 'EP'),
        ('single', 'Single'),
    ]
    VISIBILITY_CHOICES = [
        ('draft', 'Draft'),
        ('private', 'Private'),
        ('public', 'Public'),
        ('unlisted', 'Unlisted'),
    ]
    release_id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )
    artist = models.ForeignKey(
        ArtistProfile,
        on_delete=models.CASCADE,
        related_name='releases'
    )
    genre = models.ForeignKey(
        Genre,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='releases'
    )
    title = models.CharField(
        max_length=200
    )
    description = models.TextField(
        blank=True,
        null=True
    )
    release_type = models.CharField(
        max_length=20,
        choices=RELEASE_TYPE_CHOICES
    )
    cover_artwork = models.ImageField(
        upload_to='release_covers/',
        blank=True,
        null=True
    )
    visibility_status = models.CharField(
        max_length=20,
        choices=VISIBILITY_CHOICES,
        default='draft'
    )
    is_published = models.BooleanField(
        default=False
    )
    published_at = models.DateTimeField(
        blank=True,
        null=True
    )
    created_at = models.DateTimeField(
        auto_now_add=True
    )
    updated_at = models.DateTimeField(
        auto_now=True
    )
    def __str__(self):
        return self.title

class Track(models.Model):
    VISIBILITY_CHOICES = [
        ('private', 'Private'),
        ('public', 'Public'),
        ('unlisted', 'Unlisted'),
    ]
    TRANSCODING_STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('processing', 'Processing'),
        ('completed', 'Completed'),
        ('failed', 'Failed'),
    ]
    track_id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )
    artist = models.ForeignKey(
        ArtistProfile,
        on_delete=models.CASCADE,
        related_name='tracks'
    )
    genre = models.CharField(
        max_length=100,
        blank=True,
        null=True
    )
    title = models.CharField(
        max_length=200
    )
    audio_file = models.FileField(
        upload_to='tracks/',
        null=True,
        blank=True
    )
    description = models.TextField(
        blank=True,
        null=True
    )
    duration_seconds = models.PositiveIntegerField(
        null=True,
        blank=True
    )
    waveform_data = models.JSONField(
        null=True,
        blank=True
    )
    visibility_status = models.CharField(
        max_length=20,
        choices=VISIBILITY_CHOICES,
        default='private'
    )
    plays_count = models.PositiveIntegerField(
        default=0
    )
    transcoding_status = models.CharField(
        max_length=20,
        choices=TRANSCODING_STATUS_CHOICES,
        default='pending'
    )
    created_at = models.DateTimeField(
        auto_now_add=True
    )
    updated_at = models.DateTimeField(
        auto_now=True
    )
    likes = models.ManyToManyField(
        User,
        blank=True,
        related_name='liked_tracks'
    )
    def __str__(self):
        return self.title

class ListeningSession(models.Model):
    session_id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='listening_sessions',
        null=True,
        blank=True
    )
    track = models.ForeignKey(
        Track,
        on_delete=models.CASCADE,
        related_name='listening_sessions'
    )
    started_at = models.DateTimeField(
        auto_now_add=True
    )
    ended_at = models.DateTimeField(
        null=True,
        blank=True
    )
    listened_seconds = models.PositiveIntegerField(
        default=0
    )
    completion_percentage = models.FloatField(
        default=0
    )
    def __str__(self):
        return f"{self.track.title} session"
    
class ReleaseTrack(models.Model):
    release_track_id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )
    release = models.ForeignKey(
        Release,
        on_delete=models.CASCADE,
        related_name='release_tracks'
    )
    track = models.ForeignKey(
        Track,
        on_delete=models.CASCADE,
        related_name='track_releases'
    )
    track_number = models.PositiveIntegerField()
    created_at = models.DateTimeField(
        auto_now_add=True
    )
    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['release', 'track'],
                name='unique_release_track'
            ),
            models.UniqueConstraint(
                fields=['release', 'track_number'],
                name='unique_track_number_per_release'
            )
        ]
    def __str__(self):
        return f"{self.release.title} - Track {self.track_number}"
    
class TrackFile(models.Model):
    FILE_TYPE_CHOICES = [
        ('original', 'Original'),
        ('mp3', 'MP3'),
        ('aac', 'AAC'),
        ('ogg', 'OGG'),
    ]
    PROCESSING_STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('processing', 'Processing'),
        ('completed', 'Completed'),
        ('failed', 'Failed'),
    ]
    track_file_id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )
    track = models.ForeignKey(
        Track,
        on_delete=models.CASCADE,
        related_name='track_files'
    )
    file_type = models.CharField(
        max_length=20,
        choices=FILE_TYPE_CHOICES
    )
    codec = models.CharField(
        max_length=50,
        null=True,
        blank=True
    )
    bitrate = models.PositiveIntegerField(
        null=True,
        blank=True
    )
    sample_rate = models.PositiveIntegerField(
        null=True,
        blank=True
    )
    duration_seconds = models.PositiveIntegerField(
        null=True,
        blank=True
    )
    file_size = models.PositiveBigIntegerField()
    mime_type = models.CharField(
        max_length=100
    )
    audio_file = models.FileField(
        upload_to='tracks/',
        max_length=500,
        unique=True,
        null=True,
        blank=True
    )
    checksum = models.CharField(
        max_length=255
    )
    is_primary = models.BooleanField(
        default=False
    )
    processing_status = models.CharField(
        max_length=20,
        choices=PROCESSING_STATUS_CHOICES,
        default='pending'
    )
    created_at = models.DateTimeField(
        auto_now_add=True
    )
    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['track'],
                condition=models.Q(is_primary=True),
                name='unique_primary_file_per_track'
            )
        ]
    def __str__(self):
        return f"{self.track.title} - {self.file_type}"

class Comment(models.Model):
    comment_id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )
    track = models.ForeignKey(
        Track,
        on_delete=models.CASCADE,
        related_name='comments'
    )
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='comments'
    )
    content = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    def __str__(self):
        return f"{self.user.username} commented on {self.track.title}"

class Playlist(models.Model):

    cover_mode = models.CharField(
        max_length=10,
        choices=[
            ("auto", "Auto"),
            ("custom", "Custom"),
            ("none", "None"),
        ],
        default="auto"
    )

    playlist_id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    owner = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="playlists"
    )

    title = models.CharField(
        max_length=200
    )

    description = models.TextField(
        blank=True,
        null=True
    )

    is_public = models.BooleanField(
        default=False
    )

    cover_artwork = models.ImageField(
        upload_to="playlist_covers/",
        blank=True,
        null=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    def __str__(self):
        return self.title

class PlaylistTrack(models.Model):

    playlist_track_id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    playlist = models.ForeignKey(
        Playlist,
        on_delete=models.CASCADE,
        related_name="playlist_tracks"
    )

    track = models.ForeignKey(
        Track,
        on_delete=models.CASCADE,
        related_name="playlist_entries"
    )

    position = models.PositiveIntegerField()

    added_at = models.DateTimeField(
        auto_now_add=True
    )

    class Meta:

        ordering = ["position"]

        constraints = [

            models.UniqueConstraint(
                fields=[
                    "playlist",
                    "track"
                ],
                name="unique_track_per_playlist"
            ),

            models.UniqueConstraint(
                fields=[
                    "playlist",
                    "position"
                ],
                name="unique_position_per_playlist"
            ),
        ]

    def __str__(self):

        return (
            f"{self.playlist.title} - "
            f"{self.track.title}"
        )

class FollowedArtist(models.Model):

    followed_artist_id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="followed_artists"
    )

    artist = models.ForeignKey(
        ArtistProfile,
        on_delete=models.CASCADE,
        related_name="followers"
    )

    followed_at = models.DateTimeField(
        auto_now_add=True
    )

    class Meta:

        constraints = [

            models.UniqueConstraint(
                fields=[
                    "user",
                    "artist"
                ],
                name="unique_followed_artist"
            )

        ]

    def __str__(self):

        return (
            f"{self.user.username} follows "
            f"{self.artist.artist_name}"
        )