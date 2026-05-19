from django.db import models
from django.contrib.auth.models import User
class ArtistProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    artist_name = models.CharField(max_length=255)
    bio = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    def __str__(self):
        return self.artist_name