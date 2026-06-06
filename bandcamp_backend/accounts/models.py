from django.db import models
from django.contrib.auth.models import AbstractUser
import uuid
class User(AbstractUser):
    ROLE_CHOICES = [
        ('listener', 'Listener'),
        ('artist', 'Artist'),
        ('admin', 'Admin'),
    ]
    user_id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )
    email = models.EmailField(
        unique=True
    )
    role = models.CharField(
        max_length=20,
        choices=ROLE_CHOICES
    )
    created_at = models.DateTimeField(
        auto_now_add=True
    )
    def __str__(self):
        return self.username
    @property
    def id(self):
        return self.user_id

class ArtistProfile(models.Model):
    artist_id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )
    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name='artist_profile'
    )
    artist_name = models.CharField(
        max_length=100,
        unique=True
    )
    bio = models.TextField(
        blank=True,
        null=True
    )
    profile_image = models.ImageField(
        upload_to='artist_profiles/',
        blank=True,
        null=True
    )
    social_links = models.JSONField(
        blank=True,
        null=True
    )
    created_at = models.DateTimeField(
        auto_now_add=True
    )
    def __str__(self):
        return self.artist_name