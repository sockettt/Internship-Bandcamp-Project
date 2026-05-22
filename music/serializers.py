from rest_framework import serializers
from .models import Track
class TrackSerializer(serializers.ModelSerializer):
    class Meta:
        model = Track
        fields = [
            'title',
            'description',
            'duration_seconds',
            'visibility_status',
            'audio_file'
        ]