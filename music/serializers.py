from rest_framework import serializers
from .models import ReleaseTrack, Track, Release, Comment, Genre
from mutagen.mp3 import MP3

class TrackSerializer(serializers.ModelSerializer):

    likes_count = serializers.SerializerMethodField()

    liked_by_user = serializers.SerializerMethodField()

    release_id = serializers.SerializerMethodField()

    display_artwork = serializers.SerializerMethodField()

    artist_name = serializers.CharField(
    source='artist.artist_name',
    read_only=True
    )

    artist_id = serializers.UUIDField(
        source='artist.artist_id',
        read_only=True
    )
    cover_artwork = serializers.ImageField(
        required=False,
        allow_null=True
    )

    track_type = serializers.CharField(
        required=False
    )

    class Meta:
        model = Track

        fields = [
            'track_id',
            'title',
            'description',
            'genre',
            'artist_name',
            'artist_id',
            'release_id',
            'track_type',
            'cover_artwork',
            'display_artwork',
            'duration_seconds',
            'waveform_data',
            'visibility_status',
            'audio_file',
            'likes_count',
            'plays_count',
            'liked_by_user',
        ]

        read_only_fields = [
            'duration_seconds',
            'artist_name',
            'artist_id',
            'release_id',
            'display_artwork',
        ]

    def get_likes_count(self, obj):
        return obj.likes.count()

    def get_liked_by_user(self, obj):

        request = self.context.get(
            "request"
        )

        if (
            request and
            request.user.is_authenticated
        ):
            return obj.likes.filter(
                pk=request.user.pk
            ).exists()

        return False
    
    def get_release_id(self, obj):

        release_track = (
            ReleaseTrack.objects
            .filter(track=obj)
            .first()
        )

        if release_track:

            return str(
                release_track.release.release_id
            )

        return None
    
    def get_display_artwork(self, obj):
        release_track = (
            ReleaseTrack.objects
            .filter(track=obj)
            .select_related('release')
            .first()
        )
        if release_track:
            release = release_track.release
            if release.cover_artwork:
                return (
                    release.cover_artwork.url
                )
        if obj.cover_artwork:
            return (
                obj.cover_artwork.url
            )
        return None

    def validate_audio_file(self, value):

        allowed_extensions = [
            'mp3',
            'wav'
        ]

        extension = (
            value.name
            .split('.')[-1]
            .lower()
        )

        if extension not in allowed_extensions:
            raise serializers.ValidationError(
                "Only MP3 and WAV files are allowed."
            )

        max_size = (
            10 * 1024 * 1024
        )

        if value.size > max_size:
            raise serializers.ValidationError(
                "File size must be under 10MB."
            )

        return value

    def create(self, validated_data):

        audio_file = validated_data.get(
            'audio_file'
        )

        duration = 0

        if audio_file:

            audio = MP3(audio_file)

            duration = int(
                audio.info.length
            )

        validated_data[
            'duration_seconds'
        ] = duration

        return Track.objects.create(
            **validated_data
        )

class UpdateTrackSerializer(serializers.ModelSerializer):
    class Meta:
        model = Track
        fields = [
            'title',
            'description',
            'genre',
            'visibility_status',
            'track_type',
            'cover_artwork',
        ]

class ReleaseSerializer(serializers.ModelSerializer):

    artist_name = serializers.CharField(
        source='artist.artist_name',
        read_only=True
    )

    artist_id = serializers.UUIDField(
        source='artist.artist_id',
        read_only=True
    )

    class Meta:
        model = Release
        fields = [
            'release_id',
            'artist_id',
            'artist_name',
            'genre',
            'title',
            'description',
            'release_type',
            'cover_artwork',
            'visibility_status',
            'is_published',
            'published_at',
            'total_tracks',
            'created_at',
            'updated_at'
        ]

        read_only_fields = [
            'release_id',
            'artist_id',
            'artist_name',
            'is_published',
            'published_at',
            'total_tracks',
            'created_at',
            'updated_at'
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

class ReleaseTrackSerializer(
    serializers.ModelSerializer
):

    track_id = serializers.UUIDField(
        source='track.track_id',
        read_only=True
    )

    track_title = serializers.CharField(
        source='track.title',
        read_only=True
    )

    artist_name = serializers.CharField(
        source='track.artist.artist_name',
        read_only=True
    )

    plays_count = serializers.IntegerField(
        source='track.plays_count',
        read_only=True
    )

    display_artwork = serializers.SerializerMethodField()

    stream_url = serializers.SerializerMethodField()

    class Meta:

        model = ReleaseTrack

        fields = [
            'release_track_id',
            'track',
            'track_id',
            'track_title',
            'artist_name',
            'plays_count',
            'display_artwork',
            'track_number',
            'stream_url',
            'created_at'
        ]

        read_only_fields = [
            'release_track_id',
            'created_at'
        ]

    def get_stream_url(
        self,
        obj
    ):

        return (
            f"/api/music/tracks/"
            f"{obj.track.track_id}/stream/"
        )

    def get_display_artwork(
        self,
        obj
    ):

        if (
            obj.release.cover_artwork
        ):

            return (
                obj.release
                .cover_artwork.url
            )

        return None

class PublicReleaseDetailSerializer(serializers.ModelSerializer):

    artist_name = serializers.CharField(
        source='artist.artist_name',
        read_only=True
    )

    artist_id = serializers.UUIDField(
        source='artist.artist_id',
        read_only=True
    )

    tracks = ReleaseTrackSerializer(
        source='release_tracks',
        many=True,
        read_only=True
    )

    genre_name = serializers.CharField(
        source="genre.name",
        read_only=True
    )

    class Meta:
        model = Release

        fields = [
            'release_id',
            'artist_id',
            'artist_name',
            'genre_name',
            'title',
            'description',
            'release_type',
            'cover_artwork',
            'visibility_status',
            'published_at',
            'total_tracks',
            'created_at',
            'tracks'
        ]

class GenreSerializer(serializers.ModelSerializer):
    class Meta:
        model = Genre
        fields = [
            "genre_id",
            "name",
            "slug"
        ]