from rest_framework import serializers
from .models import ReleaseTrack, Track, Release, Comment, Genre, Playlist, PlaylistTrack, FollowedArtist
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
            .select_related("release")
            .first()
        )

        if (
            release_track and
            release_track.release.cover_artwork
        ):
            return (
                release_track
                .release
                .cover_artwork
                .url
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

class UpdateTrackSerializer(serializers.ModelSerializer):
    class Meta:
        model = Track
        fields = [
            'title',
            'description',
            'genre',
            'visibility_status',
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
    track_count = serializers.SerializerMethodField()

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
            'track_count',
            'created_at',
            'updated_at'
        ]

        read_only_fields = [
            'release_id',
            'artist_id',
            'artist_name',
            'is_published',
            'published_at',
            'track_count',
            'created_at',
            'updated_at'
        ]

    def get_track_count(self, obj):
        return obj.release_tracks.count()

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

class PublicReleaseDetailSerializer(
    serializers.ModelSerializer
):

    artist_name = serializers.CharField(
        source='artist.artist_name',
        read_only=True
    )

    artist_id = serializers.UUIDField(
        source='artist.artist_id',
        read_only=True
    )

    tracks = serializers.SerializerMethodField()

    genre_name = serializers.CharField(
        source="genre.name",
        read_only=True
    )

    track_count = serializers.SerializerMethodField()

    total_duration_seconds = (
        serializers.SerializerMethodField()
    )

    published_year = (
        serializers.SerializerMethodField()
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
            'published_year',
            'track_count',
            'total_duration_seconds',
            'created_at',
            'tracks'
        ]

    def get_tracks(
        self,
        obj
    ):

        release_tracks = (
            obj.release_tracks
            .filter(
                track__visibility_status='public'
            )
            .order_by(
                'track_number'
            )
        )

        return ReleaseTrackSerializer(
            release_tracks,
            many=True,
            context=self.context
        ).data

    def get_track_count(
        self,
        obj
    ):

        return (
            obj.release_tracks.count()
        )

    def get_total_duration_seconds(
        self,
        obj
    ):

        total_duration = 0

        for release_track in (
            obj.release_tracks.all()
        ):

            total_duration += (
                release_track.track.duration_seconds
                or 0
            )

        return total_duration

    def get_published_year(
        self,
        obj
    ):

        if obj.published_at:

            return (
                obj.published_at.year
            )

        return None

class GenreSerializer(serializers.ModelSerializer):
    class Meta:
        model = Genre
        fields = [
            "genre_id",
            "name",
            "slug"
        ]

class CreateReleaseTrackSerializer(
    serializers.ModelSerializer
):

    track_number = serializers.IntegerField(
        write_only=True
    )

    class Meta:
        model = Track

        fields = [
            'title',
            'description',
            'genre',
            'audio_file',
            'track_number',
        ]

    def validate_audio_file(
        self,
        value
    ):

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
    
class PlaylistTrackSerializer(serializers.ModelSerializer):

    track_id = serializers.UUIDField(
        source="track.track_id",
        read_only=True
    )

    track_title = serializers.CharField(
        source="track.title",
        read_only=True
    )

    artist_name = serializers.CharField(
        source="track.artist.artist_name",
        read_only=True
    )
    release_id = serializers.SerializerMethodField()

    artist_id = serializers.UUIDField(
        source="track.artist.artist_id",
        read_only=True
    )
    duration_seconds = serializers.IntegerField(
        source="track.duration_seconds",
        read_only=True
    )
    display_artwork = serializers.SerializerMethodField()

    class Meta:

        model = PlaylistTrack

        fields = [
            "playlist_track_id",
            "track_id",
            "track_title",
            "artist_name",
            "artist_id",
            "release_id",
            "display_artwork",
            "duration_seconds",
            "position"
        ]

    def get_release_id(self,obj):
        release_track = (
            ReleaseTrack.objects
            .filter(
                track=obj.track
            )
            .first()
        )

        if release_track:

            return str(
                release_track.release.release_id
            )

        return None
    
    def get_display_artwork(
        self,
        obj
    ):

        release_track = (
            ReleaseTrack.objects
            .filter(
                track=obj.track
            )
            .select_related(
                "release"
            )
            .first()
        )

        if (
            release_track and
            release_track.release.cover_artwork
        ):

            return (
                release_track
                .release
                .cover_artwork.url
            )

        return None

class PlaylistSerializer(serializers.ModelSerializer):

    track_count = serializers.SerializerMethodField()

    playlist_display_artwork = serializers.SerializerMethodField()

    cover_artwork = serializers.ImageField( read_only=True)

    cover_mode = serializers.CharField(read_only=True)

    class Meta:

        model = Playlist

        fields = [
            "playlist_id",
            "title",
            "description",
            "is_public",
            "cover_artwork",
            "cover_mode",
            "playlist_display_artwork",
            "track_count",
            "created_at"
        ]

    def get_track_count(
        self,
        obj
    ):
        return (
            obj.playlist_tracks.count()
        )
    
    def get_playlist_display_artwork(
        self,
        obj
    ):

        if (
            obj.cover_mode == "custom"
            and obj.cover_artwork
        ):

            return (
                obj.cover_artwork.url
            )

        if obj.cover_mode == "none":

            return None

        first_track = (
            obj.playlist_tracks
            .select_related("track")
            .order_by("position")
            .first()
        )

        if first_track:

            release_track = (
                ReleaseTrack.objects
                .filter(
                    track=first_track.track
                )
                .select_related(
                    "release"
                )
                .first()
            )

            if (
                release_track and
                release_track.release.cover_artwork
            ):

                return (
                    release_track
                    .release
                    .cover_artwork.url
                )

        return None

class PlaylistDetailSerializer(serializers.ModelSerializer):

    tracks = serializers.SerializerMethodField()

    owner_username = serializers.CharField(
            source="owner.username",
            read_only=True
        )
    cover_artwork = serializers.ImageField(read_only=True)
    playlist_display_artwork = serializers.SerializerMethodField()
    cover_mode = serializers.CharField(read_only=True)

    class Meta:

        model = Playlist

        fields = [
            "playlist_id",
            "title",
            "description",
            "is_public",
            "cover_artwork",
            "cover_mode",
            "playlist_display_artwork",
            "owner_username",
            "tracks"
        ]

    def get_tracks(
        self,
        obj
    ):

        tracks = (
            obj.playlist_tracks
            .select_related(
                "track",
                "track__artist"
            )
            .order_by(
                "position"
            )
        )

        return (
            PlaylistTrackSerializer(
                tracks,
                many=True
            ).data
        )
    
    def get_playlist_display_artwork(
        self,
        obj
    ):

        if (
            obj.cover_mode == "custom"
            and obj.cover_artwork
        ):

            return (
                obj.cover_artwork.url
            )

        if obj.cover_mode == "none":

            return None

        first_track = (
            obj.playlist_tracks
            .select_related("track")
            .order_by("position")
            .first()
        )

        if first_track:

            release_track = (
                ReleaseTrack.objects
                .filter(
                    track=first_track.track
                )
                .select_related(
                    "release"
                )
                .first()
            )

            if (
                release_track and
                release_track.release.cover_artwork
            ):

                return (
                    release_track
                    .release
                    .cover_artwork.url
                )

        return None

class FollowedArtistSerializer(
    serializers.ModelSerializer
):

    artist_id = serializers.UUIDField(
        source="artist.artist_id",
        read_only=True
    )

    artist_name = serializers.CharField(
        source="artist.artist_name",
        read_only=True
    )

    profile_image = serializers.SerializerMethodField()

    class Meta:

        model = FollowedArtist

        fields = [
            "artist_id",
            "artist_name",
            "profile_image"
        ]

    def get_profile_image(
        self,
        obj
    ):

        if obj.artist.profile_image:

            return (
                obj.artist
                .profile_image
                .url
            )

        return None