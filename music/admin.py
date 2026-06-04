from django.contrib import admin
from .models import Genre, Release, Track, ReleaseTrack, TrackFile, ListeningSession
admin.site.register(Genre)
admin.site.register(Release)
admin.site.register(Track)
admin.site.register(ReleaseTrack)
admin.site.register(TrackFile)
admin.site.register(ListeningSession)