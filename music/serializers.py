from rest_framework import serializers
from .models import Track, Comment
from mutagen.mp3 import MP3

class TrackSerializer(serializers.ModelSerializer):
    likes_count = serializers.SerializerMethodField()
    class Meta:
        model = Track
        fields = [
            'track_id',
            'title',
            'description',
            'genre',
            'duration_seconds',
            'visibility_status',
            'audio_file',
            'likes_count'
        ]
        read_only_fields = ['duration_seconds']
    def get_likes_count(self, obj):
        return obj.likes.count()
    def validate_audio_file(self, value):
        # file extension validation
        allowed_extensions = ['mp3', 'wav']
        extension = value.name.split('.')[-1].lower()
        if extension not in allowed_extensions:
            raise serializers.ValidationError(
                "Only MP3 and WAV files are allowed."
            )
        # file size validation
        max_size = 10 * 1024 * 1024
        if value.size > max_size:
            raise serializers.ValidationError(
                "File size must be under 10MB."
            )
        return value

    def create(self, validated_data):
        audio_file = validated_data.get('audio_file')
        duration = 0
        if audio_file:
            audio = MP3(audio_file)
            duration = int(audio.info.length)
        validated_data['duration_seconds'] = duration
        return Track.objects.create(**validated_data)

class UpdateTrackSerializer(serializers.ModelSerializer):
    class Meta:
        model = Track
        fields = [
            'title',
            'description',
            'genre',
            'visibility_status'
        ]

class CommentSerializer(serializers.ModelSerializer):
    username = serializers.CharField(
        source='user.username',
        read_only=True
    )
    class Meta:
        model = Comment
        fields = [
            'comment_id',
            'username',
            'content',
            'created_at'
        ]
        read_only_fields = [
            'comment_id',
            'username',
            'created_at'
        ]