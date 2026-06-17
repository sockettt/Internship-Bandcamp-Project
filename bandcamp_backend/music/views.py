from django.shortcuts import render
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated, AllowAny
from .serializers import (TrackSerializer, UpdateTrackSerializer, CommentSerializer,
ReleaseSerializer, ReleaseTrackSerializer, PublicReleaseDetailSerializer,  GenreSerializer, 
CreateReleaseTrackSerializer, PlaylistSerializer, PlaylistDetailSerializer, FollowedArtistSerializer)
from .models import Track, Comment, Release, ReleaseTrack, Genre, Playlist, PlaylistTrack, FollowedArtist
from accounts.permissions import IsArtist
from accounts.models import ArtistProfile
from rest_framework.parsers import MultiPartParser, FormParser
from django.http import FileResponse, StreamingHttpResponse
from .streaming import stream_file
from django.db.models import Q, Avg, Count, Sum
from django.utils import timezone
from processing.tasks import process_track_upload
import os
from music.models import Track, ListeningSession
import mimetypes
from accounts.models import ArtistProfile
from django.db.models.functions import Coalesce
from mutagen.mp3 import MP3
from processing.tasks import process_track_upload
from django.db import transaction

class ArtistTrackListView(APIView):
    permission_classes = [IsAuthenticated, IsArtist]
    def get(self, request):
        artist_profile = request.user.artist_profile
        tracks = Track.objects.filter(
            artist=artist_profile
        ).order_by('-created_at')
        serializer = TrackSerializer(
            tracks,
            many=True
        )
        return Response(serializer.data)

class TrackDetailView(APIView):
    permission_classes = [IsAuthenticated, IsArtist]
    def get(self, request, track_id):
        artist_profile = request.user.artist_profile
        try:
            track = Track.objects.get(
                track_id=track_id,
                artist=artist_profile
            )
        except Track.DoesNotExist:
            return Response(
                {'error': 'Track not found'},
                status=status.HTTP_404_NOT_FOUND
            )
        serializer = TrackSerializer(track)
        return Response(serializer.data)

class UpdateTrackView(APIView):
    permission_classes = [IsAuthenticated, IsArtist]
    parser_classes = [
        MultiPartParser,
        FormParser
    ]
    def patch(self, request, track_id):
        try:
            track = Track.objects.get(track_id=track_id)
        except Track.DoesNotExist:
            return Response(
                {'error': 'Track not found'},
                status=status.HTTP_404_NOT_FOUND
            )
        # Prevent editing others' tracks
        if track.artist != request.user.artist_profile:
            return Response(
                {'error': 'Not allowed'},
                status=status.HTTP_403_FORBIDDEN
            )
        serializer = UpdateTrackSerializer(
            track,
            data=request.data,
            partial=True
        )
        if serializer.is_valid():
            serializer.save()
            return Response({
                'message': 'Track updated successfully',
                'updated_track': serializer.data
            })
        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

class DeleteTrackView(APIView):
    permission_classes = [IsAuthenticated, IsArtist]
    def delete(self, request, track_id):
        try:
            track = Track.objects.get(track_id=track_id)
        except Track.DoesNotExist:
            return Response(
                {'error': 'Track not found'},
                status=status.HTTP_404_NOT_FOUND
            )
        # Prevent deleting others' tracks
        if track.artist != request.user.artist_profile:
            return Response(
                {'error': 'Not allowed'},
                status=status.HTTP_403_FORBIDDEN
            )
        track.delete()
        return Response({
            'message': 'Track deleted successfully'
        }, status=status.HTTP_200_OK)

class PublicTrackListView(APIView):
    permission_classes = [AllowAny]
    def get(self, request):
        tracks = Track.objects.filter(
            visibility_status='public'
        )
        serializer = TrackSerializer(
            tracks,
            many=True
        )
        return Response(serializer.data)

class PublicTrackDetailView(APIView):

    permission_classes = [AllowAny]

    def get(
        self,
        request,
        track_id
    ):

        try:

            track = Track.objects.get(
                track_id=track_id,
                visibility_status='public'
            )

        except Track.DoesNotExist:

            return Response(
                {
                    'error':
                    'Track not found'
                },
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = TrackSerializer(
            track,
            context={
                "request": request
            }
        )

        return Response(
            serializer.data
        )

class StreamTrackView(APIView):
    permission_classes = []
    def get(self, request, track_id):
        try:
            track = Track.objects.get(
                track_id=track_id,
                visibility_status='public'
            )
            track.plays_count += 1
            session_user = None
            if request.user.is_authenticated:
                session_user = request.user
            ListeningSession.objects.create(
                user=session_user,
                track=track
            )
            track.save(update_fields=['plays_count'])
            if not track.audio_file:
                return Response(
                    {'error': 'No audio file found'},
                    status=status.HTTP_404_NOT_FOUND
                )
            return stream_file(
                request=request,
                file_path=track.audio_file.path,
                content_type='audio/mpeg'
            )
        except Track.DoesNotExist:
            return Response(
                {'error': 'Track not found'},
                status=status.HTTP_404_NOT_FOUND
            )

class ToggleLikeTrackView(APIView):
    permission_classes = [IsAuthenticated]
    def post(self, request, track_id):
        try:
            track = Track.objects.get(track_id=track_id)
            user = request.user
            if user in track.likes.all():
                track.likes.remove(user)
                return Response({
                    'message': 'Track unliked',
                    'likes_count': track.likes.count()
                })
            else:
                track.likes.add(user)
                return Response({
                    'message': 'Track liked',
                    'likes_count': track.likes.count()
                })
        except Track.DoesNotExist:
            return Response(
                {'error': 'Track not found'},
                status=status.HTTP_404_NOT_FOUND
            )

class CreateCommentView(APIView):
    permission_classes = [IsAuthenticated]
    def post(self, request, track_id):
        try:
            track = Track.objects.get(
                track_id=track_id
            )
        except Track.DoesNotExist:
            return Response(
                {'error': 'Track not found'},
                status=status.HTTP_404_NOT_FOUND
            )
        serializer = CommentSerializer(
            data=request.data
        )
        if serializer.is_valid():
            serializer.save(
                user=request.user,
                track=track
            )
            return Response({
                'message': 'Comment added successfully',
                'comment': serializer.data
            }, status=status.HTTP_201_CREATED)
        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

class CreateReleaseView(APIView):
    permission_classes = [IsAuthenticated]
    def post(self, request):
        if request.user.role != 'artist':
            return Response(
                {
                    "error": "Only artists can create releases"
                },
                status=status.HTTP_403_FORBIDDEN
            )
        try:
            artist_profile = request.user.artist_profile
        except ArtistProfile.DoesNotExist:
            return Response(
                {
                    "error": "Artist profile not found"
                },
                status=status.HTTP_404_NOT_FOUND
            )
        serializer = ReleaseSerializer(
            data=request.data
        )
        if serializer.is_valid():

            serializer.save(
                artist=artist_profile
            )
            return Response(
                {
                    "message": "Release created successfully",
                    "release": serializer.data
                },
                status=status.HTTP_201_CREATED
            )
        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

class MyReleaseListView(APIView):
    permission_classes = [IsAuthenticated]
    def get(self, request):
        if request.user.role != 'artist':
            return Response(
                {
                    "error": "Only artists can view releases"
                },
                status=status.HTTP_403_FORBIDDEN
            )
        try:
            artist_profile = request.user.artist_profile
        except ArtistProfile.DoesNotExist:
            return Response(
                {
                    "error": "Artist profile not found"
                },
                status=status.HTTP_404_NOT_FOUND
            )
        releases = Release.objects.filter(
            artist=artist_profile
        ).order_by('-created_at')

        serializer = ReleaseSerializer(
            releases,
            many=True
        )
        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )

class TrackCommentListView(APIView):
    permission_classes = [AllowAny]
    def get(self, request, track_id):
        try:
            track = Track.objects.get(
                track_id=track_id
            )
        except Track.DoesNotExist:
            return Response(
                {'error': 'Track not found'},
                status=status.HTTP_404_NOT_FOUND
            )
        comments = Comment.objects.filter(
            track=track
        ).order_by('-created_at')
        serializer = CommentSerializer(
            comments,
            many=True
        )
        return Response(serializer.data)

class SearchTrackView(APIView):
    permission_classes = [AllowAny]
    def get(self, request):
        query = request.GET.get("q")
        if not query:
            return Response(
                {
                    "error":
                    "Search query is required"
                },
                status=400
            )
        artists = ArtistProfile.objects.filter(
            artist_name__icontains=query
        )[:5]
        releases = Release.objects.filter(
            title__icontains=query,
            visibility_status="public",
            is_published=True
        )[:5]
        tracks = Track.objects.filter(
            Q(title__icontains=query) |
            Q(description__icontains=query),
            visibility_status="public"
        )[:5]
        return Response({
            "artists": [
                {
                    "artist_id":
                    artist.artist_id,
                    "artist_name":
                    artist.artist_name,
                    "profile_image":
                    (
                        artist.profile_image.url
                        if artist.profile_image
                        else None
                    )
                }
                for artist in artists
            ],
            "releases": [
                {
                    "release_id":
                    release.release_id,
                    "title":
                    release.title,
                    "artist_name":
                    release.artist.artist_name,
                    "cover_artwork":
                    (
                        release.cover_artwork.url
                        if release.cover_artwork
                        else None
                    )
                }
                for release in releases
            ],
            "tracks": [
                {
                    "track_id":
                    track.track_id,
                    "title":
                    track.title,
                    "artist_name":
                    track.artist.artist_name,
                    "plays_count":
                    track.plays_count
                }
                for track in tracks
            ]
        })

class CreateTrackInReleaseView(
    APIView
):

    permission_classes = [
        IsAuthenticated
    ]

    def post(
        self,
        request,
        release_id
    ):

        if request.user.role != 'artist':

            return Response(
                {
                    "error":
                    "Only artists can upload tracks"
                },
                status=403
            )

        try:

            release = Release.objects.get(
                release_id=release_id,
                artist=request.user.artist_profile
            )

        except Release.DoesNotExist:

            return Response(
                {
                    "error":
                    "Release not found"
                },
                status=404
            )
        if (
            release.release_type == "single"
            and
            release.release_tracks.count() >= 3
        ):

            return Response(
                {
                    "error":
                    (
                        "This Single already "
                        "contains 3 tracks. "
                        "No more tracks can "
                        "be added."
                    )
                },
                status=400
            )

        serializer = (
            CreateReleaseTrackSerializer(
                data=request.data
            )
        )

        serializer.is_valid(
            raise_exception=True
        )

        audio_file = (
            serializer.validated_data[
                'audio_file'
            ]
        )

        audio = MP3(
            audio_file
        )

        duration = int(
            audio.info.length
        )

        track = Track.objects.create(
            artist=request.user.artist_profile,
            title=serializer.validated_data[
                'title'
            ],
            description=serializer.validated_data.get(
                'description'
            ),
            genre=serializer.validated_data.get(
                'genre'
            ),
            audio_file=audio_file,
            duration_seconds=duration,
            visibility_status='private'
        )
        process_track_upload.delay(
            str(track.track_id)
        )

        ReleaseTrack.objects.create(
            release=release,
            track=track,
            track_number=serializer.validated_data[
                'track_number'
            ]
        )

        release.total_tracks = (
            release.release_tracks.count()
        )

        release.save()

        return Response(
            TrackSerializer(
                track,
                context={
                    "request":
                    request
                }
            ).data,
            status=201
        )    

class ReleaseTrackListView(APIView):
    def get(self, request, release_id):
        try:
            release = Release.objects.get(
                release_id=release_id
            )
        except Release.DoesNotExist:
            return Response(
                {
                    "error": "Release not found"
                },
                status=status.HTTP_404_NOT_FOUND
            )
        release_tracks = ReleaseTrack.objects.filter(
            release=release
        )
        serializer = ReleaseTrackSerializer(
            release_tracks,
            many=True
        )
        return Response(serializer.data)

class PublicReleaseListView(APIView):
    def get(self, request):
        releases = Release.objects.filter(
            visibility_status='public',
            is_published=True
        )
        serializer = ReleaseSerializer(
            releases,
            many=True
        )
        return Response(serializer.data)

class PublicReleaseDetailView(APIView):
    def get(self, request, release_id):
        try:
            release = Release.objects.get(
                release_id=release_id,
                visibility_status='public',
                is_published=True
            )
        except Release.DoesNotExist:
            return Response(
                {
                    "error": "Release not found"
                },
                status=status.HTTP_404_NOT_FOUND
            )
        serializer = PublicReleaseDetailSerializer(release)
        return Response(serializer.data)

class PublishReleaseView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request, release_id):

        try:

            artist_profile = (
                request.user.artist_profile
            )

            release = Release.objects.get(
                release_id=release_id,
                artist=artist_profile
            )

        except Release.DoesNotExist:

            return Response(
                {
                    "error":
                    "Release not found"
                },
                status=status.HTTP_404_NOT_FOUND
            )

        if release.release_tracks.count() == 0:

            return Response(
                {
                    "error":
                    "Cannot publish an empty release"
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        if not release.cover_artwork:

            return Response(
                {
                    "error":
                    "Cover artwork is required."
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        track_count = (
            release.release_tracks.count()
        )

        force_publish = (
            request.data.get(
                "force_publish",
                False
            )
        )

        if release.release_type == "single":

            if track_count > 3:

                return Response(
                    {
                        "error":
                        (
                            "Release has more than "
                            "3 tracks. Please change "
                            "release type to EP or Album."
                        )
                    },
                    status=400
                )

        elif release.release_type == "ep":

            if track_count < 4:

                if not force_publish:

                    return Response(
                        {
                            "warning":
                            (
                                "Warning: This EP "
                                "has less than 4 tracks."
                            ),
                            "suggestion":
                            (
                                "Suggestion: Change "
                                "release type to Single."
                            ),
                            "requires_confirmation":
                            True
                        },
                        status=409
                    )

            elif track_count > 6:

                if not force_publish:

                    return Response(
                        {
                            "warning":
                            (
                                "Warning: This EP "
                                "has more than 6 tracks."
                            ),
                            "suggestion":
                            (
                                "Suggestion: Change "
                                "release type to Album."
                            ),
                            "requires_confirmation":
                            True
                        },
                        status=409
                    )

        elif release.release_type == "album":

            if track_count < 4:

                if not force_publish:

                    return Response(
                        {
                            "warning":
                            (
                                "Warning: This Album "
                                "has less than 4 tracks."
                            ),
                            "suggestion":
                            (
                                "Suggestion: Change "
                                "release type to Single."
                            ),
                            "requires_confirmation":
                            True
                        },
                        status=409
                    )

            elif track_count < 7:

                if not force_publish:

                    return Response(
                        {
                            "warning":
                            (
                                "Warning: This Album "
                                "has only 4-6 tracks."
                            ),
                            "suggestion":
                            (
                                "Suggestion: Change "
                                "release type to EP."
                            ),
                            "requires_confirmation":
                            True
                        },
                        status=409
                    )

        release.is_published = True

        release.published_at = (
            timezone.now()
        )

        release.visibility_status = (
            "public"
        )

        for release_track in release.release_tracks.all():

            release_track.track.visibility_status = (
                "public"
            )

            release_track.track.save(
                update_fields=[
                    "visibility_status"
                ]
            )

        release.save()

        return Response(
            {
                "message":
                "Release published successfully"
            },
            status=status.HTTP_200_OK
        )

    def delete(self, request, release_id):

        try:

            artist_profile = (
                request.user.artist_profile
            )

            release = Release.objects.get(
                release_id=release_id,
                artist=artist_profile
            )

        except Release.DoesNotExist:

            return Response(
                {
                    "error":
                    "Release not found"
                },
                status=status.HTTP_404_NOT_FOUND
            )

        release.is_published = False

        release.visibility_status = (
            "private"
        )

        for release_track in release.release_tracks.all():

            release_track.track.visibility_status = (
                "private"
            )

            release_track.track.save(
                update_fields=[
                    "visibility_status"
                ]
            )

        release.save()

        return Response(
            {
                "message":
                "Release unpublished successfully"
            },
            status=status.HTTP_200_OK
        )

class UpdateListeningSessionView(APIView):
    permission_classes = [IsAuthenticated]
    def post(self, request):
        session_id = request.data.get('session_id')
        listened_seconds = request.data.get('listened_seconds')
        try:
            session = ListeningSession.objects.get(
                session_id=session_id,
                user=request.user
            )
            session.listened_seconds = listened_seconds
            if session.track.duration_seconds > 0:
                completion = (
                    listened_seconds /
                    session.track.duration_seconds
                ) * 100
                session.completion_percentage = round(
                    completion,
                    2
                )
            session.ended_at = timezone.now()
            session.save()
            return Response({
                'message': 'Listening session updated',
                'completion_percentage': session.completion_percentage
            })
        except ListeningSession.DoesNotExist:
            return Response(
                {
                    'error': 'Session not found'
                },
                status=status.HTTP_404_NOT_FOUND
            )

class TrackAnalyticsView(APIView):
    permission_classes = [IsAuthenticated]
    def get(self, request, track_id):
        try:
            track = Track.objects.get(
                track_id=track_id
            )
            sessions = ListeningSession.objects.filter(
                track=track
            )
            total_sessions = sessions.count()
            average_completion = sessions.aggregate(
                Avg('completion_percentage')
            )['completion_percentage__avg']
            if average_completion is None:
                average_completion = 0
            full_completions = sessions.filter(
                completion_percentage__gte=90
            ).count()
            return Response({
                'title': track.title,
                'plays_count': track.plays_count,
                'total_listening_sessions': total_sessions,
                'average_completion_percentage': round(
                    average_completion,
                    2
                ),
                'full_completions': full_completions
            })
        except Track.DoesNotExist:
            return Response(
                {
                    'error': 'Track not found'
                },
                status=status.HTTP_404_NOT_FOUND
            )

class TrendingTracksView(APIView):
    permission_classes = []
    def get(self, request):
        tracks = Track.objects.filter(
            visibility_status='public'
        ).annotate(
            likes_count=Count('likes')
        ).order_by(
            '-plays_count',
            '-likes_count'
        )[:50]
        serializer = TrackSerializer(
            tracks,
            many=True,
            context={'request': request}
        )
        return Response(serializer.data)

class ArtistAnalyticsView(APIView):
    permission_classes = [IsAuthenticated]
    def get(self, request, artist_id):
        try:
            artist = ArtistProfile.objects.get(
                artist_id=artist_id
            )
            tracks = Track.objects.filter(
                artist=artist
            )
            total_tracks = tracks.count()
            total_plays = tracks.aggregate(
                Sum('plays_count')
            )['plays_count__sum']
            if total_plays is None:
                total_plays = 0
            sessions = ListeningSession.objects.filter(
                track__artist=artist
            )
            total_sessions = sessions.count()
            average_completion = sessions.aggregate(
                Avg('completion_percentage')
            )['completion_percentage__avg']
            if average_completion is None:
                average_completion = 0
            top_tracks = tracks.order_by(
                '-plays_count'
            )[:5]
            top_tracks_data = []
            for track in top_tracks:
                top_tracks_data.append({
                    'title': track.title,
                    'plays_count': track.plays_count
                })
            return Response({
                'artist': artist.artist_name,
                'total_tracks': total_tracks,
                'total_plays': total_plays,
                'total_listening_sessions': total_sessions,
                'average_completion_percentage': round(
                    average_completion,
                    2
                ),
                'top_tracks': top_tracks_data
            })
        except ArtistProfile.DoesNotExist:
            return Response(
                {
                    'error': 'Artist not found'
                },
                status=status.HTTP_404_NOT_FOUND
            )

class TopArtistsAPIView(APIView):
    permission_classes = [AllowAny]
    def get(self, request):
        artists = ArtistProfile.objects.annotate(
            total_plays=Coalesce(Sum('tracks__plays_count'), 0),
            total_tracks=Count('tracks')
        ).order_by('-total_plays')[:10]
        data = []
        for artist in artists:
            data.append({
                'artist_id': str(artist.artist_id),
                'artist_name': artist.artist_name,
                "profile_image": (
                    artist.profile_image.url
                    if artist.profile_image
                    else None
                ),
                'total_plays': artist.total_plays or 0,
                'total_tracks': artist.total_tracks
            })
        return Response(data)
    
class GenreListView(APIView):
    permission_classes = [AllowAny]
    def get(self, request):
        genres = Genre.objects.all().order_by(
            "name"
        )
        serializer = GenreSerializer(
            genres,
            many=True
        )
        return Response(
            serializer.data
        )

class DeleteReleaseView(APIView):

    permission_classes = [
        IsAuthenticated
    ]

    def delete(
        self,
        request,
        release_id
    ):

        try:

            artist = (
                request.user.artist_profile
            )

            release = Release.objects.get(
                release_id=release_id,
                artist=artist
            )

        except Release.DoesNotExist:

            return Response(
                {
                    "error":
                    "Release not found"
                },
                status=
                status.HTTP_404_NOT_FOUND
            )

        # Delete all tracks in release

        tracks = set()

        for release_track in (
            release.release_tracks.all()
        ):
            tracks.add(
                release_track.track
            )

        for track in tracks:

            if track.audio_file:
                track.audio_file.delete(
                    save=False
                )

            track.delete()

        # Delete release

        release.delete()

        return Response(
            {
                "message":
                "Release deleted successfully"
            }
        )

class UpdateReleaseView(APIView):
    permission_classes = [IsAuthenticated]

    def put(self, request, release_id):

        try:
            artist_profile = request.user.artist_profile

            release = Release.objects.get(
                release_id=release_id,
                artist=artist_profile
            )

        except ArtistProfile.DoesNotExist:
            return Response(
                {
                    "error": "Artist profile not found"
                },
                status=status.HTTP_404_NOT_FOUND
            )

        except Release.DoesNotExist:
            return Response(
                {
                    "error": "Release not found"
                },
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = ReleaseSerializer(
            release,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():

            serializer.save()

            return Response(
                {
                    "message": "Release updated successfully",
                    "release": serializer.data
                }
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

class ReorderReleaseTrackView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request, release_id):

        direction = request.data.get(
            "direction"
        )

        release_track_id = request.data.get(
            "release_track_id"
        )

        try:

            release = Release.objects.get(
                release_id=release_id,
                artist=request.user.artist_profile
            )

            current_track = (
                ReleaseTrack.objects.get(
                    release_track_id=release_track_id,
                    release=release
                )
            )

        except (
            Release.DoesNotExist,
            ReleaseTrack.DoesNotExist
        ):

            return Response(
                {
                    "error":
                    "Track not found"
                },
                status=404
            )

        if direction == "up":

            swap_track = (
                ReleaseTrack.objects
                .filter(
                    release=release,
                    track_number=
                    current_track.track_number - 1
                )
                .first()
            )

        elif direction == "down":

            swap_track = (
                ReleaseTrack.objects
                .filter(
                    release=release,
                    track_number=
                    current_track.track_number + 1
                )
                .first()
            )

        else:

            return Response(
                {
                    "error":
                    "Invalid direction"
                },
                status=400
            )

        if not swap_track:

            return Response(
                {
                    "message":
                    "Nothing to reorder"
                }
            )

        with transaction.atomic():

            temp_number = 99999

            current_number = (
                current_track.track_number
            )

            swap_number = (
                swap_track.track_number
            )

            current_track.track_number = (
                temp_number
            )

            current_track.save()

            swap_track.track_number = (
                current_number
            )

            swap_track.save()

            current_track.track_number = (
                swap_number
            )

            current_track.save()

        return Response(
            {
                "message":
                "Tracks reordered successfully"
            }
        )
    
class ArtistReleaseDetailView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request, release_id):

        if request.user.role != 'artist':

            return Response(
                {
                    "error":
                    "Only artists can view releases"
                },
                status=403
            )

        try:

            release = Release.objects.get(
                release_id=release_id,
                artist=request.user.artist_profile
            )

        except Release.DoesNotExist:

            return Response(
                {
                    "error":
                    "Release not found"
                },
                status=404
            )

        serializer = ReleaseSerializer(
            release
        )

        return Response(
            serializer.data
        )

class SearchSuggestionsView(APIView):

    permission_classes = [AllowAny]

    def get(self, request):

        query = request.GET.get("q")

        if not query:

            return Response([])

        suggestions = []

        # =====================
        # GENRE MATCH
        # =====================

        genre = (
            Genre.objects
            .filter(
                name__icontains=query
            )
            .first()
        )

        if genre:

            suggestions.append({

                "type": "genre",

                "id": genre.slug,

                "title": genre.name,

                "subtitle": "Genre"

            })

            releases = (
                Release.objects
                .filter(
                    genre=genre,
                    visibility_status="public",
                    is_published=True
                )[:2]
            )

            for release in releases:

                suggestions.append({

                    "type": "release",

                    "id": release.release_id,

                    "title": release.title,

                    "subtitle":
                    release.artist.artist_name

                })

            tracks = (
                Track.objects
                .filter(
                    genre__icontains=genre.name,
                    visibility_status="public"
                )[:1]
            )

            for track in tracks:

                suggestions.append({

                    "type": "track",

                    "id": track.track_id,

                    "title": track.title,

                    "subtitle":
                    track.artist.artist_name

                })

            artist = (
                ArtistProfile.objects
                .filter(
                    releases__genre=genre
                )
                .distinct()
                .first()
            )

            if artist:

                suggestions.append({

                    "type": "artist",

                    "id": artist.artist_id,

                    "title": artist.artist_name,

                    "subtitle": "Artist"

                })

            return Response(
                suggestions[:5]
            )

        # =====================
        # ARTIST MATCH
        # =====================

        artist = (
            ArtistProfile.objects
            .filter(
                artist_name__icontains=query
            )
            .first()
        )

        if artist:

            suggestions.append({

                "type": "artist",

                "id": artist.artist_id,

                "title": artist.artist_name,

                "subtitle": "Artist"

            })

            top_tracks = (
                Track.objects
                .filter(
                    artist=artist,
                    visibility_status="public"
                )
                .order_by(
                    "-plays_count"
                )[:4]
            )

            for track in top_tracks:

                suggestions.append({

                    "type": "track",

                    "id": track.track_id,

                    "title": track.title,

                    "subtitle":
                    artist.artist_name

                })

            return Response(
                suggestions[:5]
            )

        # =====================
        # RELEASE MATCH
        # =====================

        release = (
            Release.objects
            .filter(
                title__icontains=query,
                visibility_status="public",
                is_published=True
            )
            .first()
        )

        if release:

            suggestions.append({

                "type": "release",

                "id": release.release_id,

                "title": release.title,

                "subtitle":
                release.artist.artist_name

            })

            release_tracks = (
                ReleaseTrack.objects
                .filter(
                    release=release
                )
                .select_related(
                    "track"
                )[:4]
            )

            for rt in release_tracks:

                suggestions.append({

                    "type": "track",

                    "id":
                    rt.track.track_id,

                    "title":
                    rt.track.title,

                    "subtitle":
                    release.title

                })

            return Response(
                suggestions[:5]
            )

        # =====================
        # TRACK MATCH
        # =====================

        track = (
            Track.objects
            .filter(
                title__icontains=query,
                visibility_status="public"
            )
            .first()
        )

        if track:

            suggestions.append({

                "type": "track",

                "id": track.track_id,

                "title": track.title,

                "subtitle":
                track.artist.artist_name

            })

            release_track = (
                ReleaseTrack.objects
                .filter(
                    track=track
                )
                .first()
            )

            if release_track:

                siblings = (
                    ReleaseTrack.objects
                    .filter(
                        release=
                        release_track.release
                    )
                    .exclude(
                        track=track
                    )[:4]
                )

                for sibling in siblings:

                    suggestions.append({

                        "type": "track",

                        "id":
                        sibling.track.track_id,

                        "title":
                        sibling.track.title,

                        "subtitle":
                        release_track.release.title

                    })

            return Response(
                suggestions[:5]
            )

        return Response([])
    
class SearchDetailsView(APIView):

    permission_classes = [AllowAny]

    def get(self, request):

        query = request.GET.get("q")

        if not query:

            return Response(
                {"error": "Search query required"},
                status=400
            )

        # =====================
        # GENRE MATCH
        # =====================

        genre = Genre.objects.filter(
            name__icontains=query
        ).first()

        if genre:

            releases = (
                Release.objects
                .filter(
                    genre=genre,
                    is_published=True,
                    visibility_status="public"
                )
                .order_by("-published_at")
            )

            artists = (
                ArtistProfile.objects
                .filter(
                    releases__genre=genre,
                    releases__is_published=True,
                    releases__visibility_status="public"
                )
                .distinct()
            )

            return Response({

                "best_match_type": "genre",

                "genres": [
                    {
                        "genre_id": genre.genre_id,
                        "name": genre.name,
                        "slug": genre.slug,
                    }
                ],

                "releases": [

                    {
                        "release_id":
                            release.release_id,

                        "title":
                            release.title,

                        "cover_artwork":
                            release.cover_artwork.url
                            if release.cover_artwork
                            else None,

                        "artist_name":
                            release.artist.artist_name,
                    }

                    for release in releases[:12]

                ],

                "artists": [

                    {
                        "artist_id":
                            artist.artist_id,

                        "artist_name":
                            artist.artist_name,

                        "profile_image":
                            artist.profile_image.url
                            if artist.profile_image
                            else None,
                    }

                    for artist in artists[:12]

                ]

            })

        # =====================
        # ARTIST MATCH
        # =====================

        artist = ArtistProfile.objects.filter(
            artist_name__icontains=query
        ).first()

        if artist:

            releases = Release.objects.filter(
                artist=artist,
                is_published=True,
                visibility_status="public"
            )

            tracks = Track.objects.filter(
                artist=artist,
                visibility_status="public"
            )

            return Response({

                "best_match_type": "artist",

                "artist": {
                    "artist_id": artist.artist_id,
                    "artist_name": artist.artist_name,
                    "profile_image":
                        artist.profile_image.url
                        if artist.profile_image
                        else None
                },

                "releases": [

                    {
                        "release_id":
                            release.release_id,

                        "title":
                            release.title,

                        "cover_artwork":
                            release.cover_artwork.url
                            if release.cover_artwork
                            else None
                    }

                    for release in releases

                ],

                "tracks": [

                    {
                        "track_id":
                            track.track_id,

                        "title":
                            track.title,

                        "display_artwork":
                            (
                                ReleaseTrack.objects
                                .filter(track=track)
                                .first()
                                .release
                                .cover_artwork.url
                            )
                            if (
                                ReleaseTrack.objects
                                .filter(track=track)
                                .exists()
                                and
                                ReleaseTrack.objects
                                .filter(track=track)
                                .first()
                                .release
                                .cover_artwork
                            )
                            else None
                    }

                    for track in tracks

                ]

            })

        # =====================
        # RELEASE MATCH
        # =====================

        release = Release.objects.filter(
            title__icontains=query,
            is_published=True,
            visibility_status="public"
        ).first()

        if release:

            artist = release.artist

            release_tracks = (
                ReleaseTrack.objects
                .filter(release=release)
            )

            return Response({

                "best_match_type": "release",

                "release": {
                    "release_id": release.release_id,
                    "title": release.title,
                    "cover_artwork":
                        release.cover_artwork.url
                        if release.cover_artwork
                        else None
                },

                "artist": {
                    "artist_id": artist.artist_id,
                    "artist_name": artist.artist_name,
                    "profile_image":
                        artist.profile_image.url
                        if artist.profile_image
                        else None
                },

                "tracks": [

                    {
                        "track_id":
                            rt.track.track_id,

                        "title":
                            rt.track.title,

                        "display_artwork":
                            release.cover_artwork.url
                            if release.cover_artwork
                            else None
                    }

                    for rt in release_tracks

                ]

            })

        # =====================
        # TRACK MATCH
        # =====================

        track = Track.objects.filter(
            title__icontains=query,
            visibility_status="public"
        ).first()

        if track:

            release_track = (
                ReleaseTrack.objects
                .filter(track=track)
                .first()
            )

            release = (
                release_track.release
                if release_track
                else None
            )

            related_tracks = []

            if release:

                related_tracks = (
                    ReleaseTrack.objects
                    .filter(release=release)
                    .exclude(track=track)
                )

            return Response({

                "best_match_type": "track",

                "track": {

                    "track_id":
                        track.track_id,

                    "title":
                        track.title,

                    "display_artwork":
                        release.cover_artwork.url
                        if (
                            release and
                            release.cover_artwork
                        )
                        else None
                },

                "release": {

                    "release_id":
                        release.release_id,

                    "title":
                        release.title,

                    "cover_artwork":
                        release.cover_artwork.url
                        if release.cover_artwork
                        else None

                } if release else None,

                "artist": {

                    "artist_id":
                        track.artist.artist_id,

                    "artist_name":
                        track.artist.artist_name,

                    "profile_image":
                        track.artist.profile_image.url
                        if track.artist.profile_image
                        else None

                },

                "related_tracks": [

                    {

                        "track_id":
                            rt.track.track_id,

                        "title":
                            rt.track.title,

                        "display_artwork":
                            release.cover_artwork.url
                            if (
                                release and
                                release.cover_artwork
                            )
                            else None

                    }

                    for rt in related_tracks

                ]

            })

        return Response({
            "best_match_type": "none"
        })
    
class GenreDetailView(APIView):
    permission_classes = [AllowAny]
    def get(self, request, genre_name):
        try:
            genre = Genre.objects.get(
                name__iexact=genre_name
            )
        except Genre.DoesNotExist:
            return Response(
                {
                    "error": "Genre not found"
                },
                status=status.HTTP_404_NOT_FOUND
            )
        releases = Release.objects.filter(
            genre=genre,
            is_published=True,
            visibility_status="public"
        ).select_related(
            "artist"
        )
        return Response({
            "genre_id":
                genre.genre_id,
            "genre_name":
                genre.name,
            "releases": [
                {
                    "release_id":
                        release.release_id,

                    "title":
                        release.title,

                    "artist_id":
                        release.artist.artist_id,

                    "artist_name":
                        release.artist.artist_name,

                    "cover_artwork":
                        release.cover_artwork.url
                        if release.cover_artwork
                        else None
                }

                for release in releases

            ]
        })

class CreatePlaylistView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):

        playlist = Playlist.objects.create(
            owner=request.user,
            title=request.data.get("title"),
            description=request.data.get(
                "description",
                ""
            ),
            is_public=request.data.get(
                "is_public",
                False
            )
        )

        return Response(
            PlaylistSerializer(
                playlist
            ).data,
            status=201
        )

class MyPlaylistListView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        playlists = (
            Playlist.objects
            .filter(
                owner=request.user
            )
            .order_by(
                "-created_at"
            )
        )

        serializer = PlaylistSerializer(
            playlists,
            many=True
        )

        return Response(
            serializer.data
        )

class PlaylistDetailView(APIView):

    permission_classes = [AllowAny]

    def get(
        self,
        request,
        playlist_id
    ):

        try:

            playlist = Playlist.objects.get(
                playlist_id=playlist_id
            )

        except Playlist.DoesNotExist:

            return Response(
                {
                    "error":
                    "Playlist not found"
                },
                status=404
            )

        serializer = PlaylistDetailSerializer(
                playlist
            )

        return Response(
            serializer.data
        )

class DeletePlaylistView(APIView):

    permission_classes = [IsAuthenticated]

    def delete(
        self,
        request,
        playlist_id
    ):

        try:

            playlist = Playlist.objects.get(
                playlist_id=playlist_id,
                owner=request.user
            )

        except Playlist.DoesNotExist:

            return Response(
                {
                    "error":
                    "Playlist not found"
                },
                status=404
            )

        playlist.delete()

        return Response({
            "message":
            "Playlist deleted"
        })

class UpdatePlaylistView(APIView):

    permission_classes = [IsAuthenticated]

    def put(
        self,
        request,
        playlist_id
    ):

        try:

            playlist = Playlist.objects.get(
                playlist_id=playlist_id,
                owner=request.user
            )

        except Playlist.DoesNotExist:

            return Response(
                {
                    "error":
                    "Playlist not found"
                },
                status=404
            )

        playlist.title = request.data.get(
            "title",
            playlist.title
        )

        playlist.description = request.data.get(
            "description",
            playlist.description
        )

        playlist.save()

        return Response({

            "message":
            "Playlist updated",

            "playlist": PlaylistSerializer(
                playlist
            ).data

        })

class AddTrackToPlaylistView(APIView):

    permission_classes = [IsAuthenticated]

    def post(
        self,
        request,
        playlist_id
    ):

        track_id = request.data.get(
                "track_id"
            )

        try:

            playlist = Playlist.objects.get(
                playlist_id=playlist_id,
                owner=request.user
            )

            track = Track.objects.get(
                track_id=track_id
            )

        except (
            Playlist.DoesNotExist,
            Track.DoesNotExist
        ):

            return Response(
                {
                    "error":
                    "Not found"
                },
                status=404
            )

        next_position = (
            playlist.playlist_tracks.count()
            + 1
        )

        PlaylistTrack.objects.create(
            playlist=playlist,
            track=track,
            position=next_position
        )

        return Response({
            "message":
            "Track added"
        })

class RemoveTrackFromPlaylistView(
    APIView
):

    permission_classes = [
        IsAuthenticated
    ]

    def delete(
        self,
        request,
        playlist_track_id
    ):

        try:

            playlist_track = (
                PlaylistTrack.objects.get(
                    playlist_track_id=
                    playlist_track_id,
                    playlist__owner=
                    request.user
                )
            )

        except PlaylistTrack.DoesNotExist:

            return Response(
                {
                    "error":
                    "Track not found"
                },
                status=404
            )

        playlist_track.delete()

        return Response({
            "message":
            "Track removed"
        })

class LikedSongsView(APIView):

    permission_classes = [
        IsAuthenticated
    ]

    def get(
        self,
        request
    ):

        tracks = (
            request.user
            .liked_tracks
            .all()
            .order_by(
                "-created_at"
            )
        )

        serializer = TrackSerializer(
                tracks,
                many=True,
                context={
                    "request":
                    request
                }
            )

        return Response(
            serializer.data
        )

class UploadPlaylistCoverView(APIView):

    permission_classes = [
        IsAuthenticated
    ]

    parser_classes = [
        MultiPartParser,
        FormParser
    ]

    def post(
        self,
        request,
        playlist_id
    ):

        try:

            playlist = Playlist.objects.get(
                playlist_id=playlist_id,
                owner=request.user
            )

        except Playlist.DoesNotExist:

            return Response(
                {
                    "error":
                    "Playlist not found"
                },
                status=404
            )

        cover_artwork = (
            request.FILES.get(
                "cover_artwork"
            )
        )

        if not cover_artwork:

            return Response(
                {
                    "error":
                    "No image uploaded"
                },
                status=400
            )

        playlist.cover_artwork = (
            cover_artwork
        )

        playlist.cover_mode = "custom"

        playlist.save()

        return Response({

            "message":
            "Playlist cover updated",

            "cover_artwork":
            playlist.cover_artwork.url

        })

class ToggleFollowArtistView(APIView):

    permission_classes = [
        IsAuthenticated
    ]

    def get(
        self,
        request,
        artist_id
    ):

        try:

            artist = (
                ArtistProfile.objects.get(
                    artist_id=artist_id
                )
            )

        except ArtistProfile.DoesNotExist:

            return Response(
                {
                    "error":
                    "Artist not found"
                },
                status=404
            )

        following = (
            FollowedArtist.objects.filter(
                user=request.user,
                artist=artist
            )
            .exists()
        )

        return Response({

            "following":
            following

        })

    def post(
        self,
        request,
        artist_id
    ):

        try:

            artist = (
                ArtistProfile.objects.get(
                    artist_id=artist_id
                )
            )

        except ArtistProfile.DoesNotExist:

            return Response(
                {
                    "error":
                    "Artist not found"
                },
                status=404
            )

        followed = (
            FollowedArtist.objects.filter(
                user=request.user,
                artist=artist
            )
            .first()
        )

        if followed:

            followed.delete()

            return Response({

                "following":
                False

            })

        FollowedArtist.objects.create(

            user=request.user,

            artist=artist

        )

        return Response({

            "following":
            True

        })

class MyFollowedArtistsView(
    APIView
):

    permission_classes = [
        IsAuthenticated
    ]

    def get(
        self,
        request
    ):

        followed_artists = (

            FollowedArtist.objects

            .filter(
                user=request.user
            )

            .select_related(
                "artist"
            )

            .order_by(
                "-followed_at"
            )

        )

        serializer = (
            FollowedArtistSerializer(
                followed_artists,
                many=True
            )
        )

        return Response(
            serializer.data
        )

class RemovePlaylistCoverView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request, playlist_id):

        try:

            playlist = Playlist.objects.get(
                playlist_id=playlist_id,
                owner=request.user
            )

        except Playlist.DoesNotExist:

            return Response(
                {"error": "Playlist not found"},
                status=404
            )

        playlist.cover_mode = "none"
        playlist.save()

        return Response({
            "message": "Cover removed"
        })

class RevertPlaylistCoverView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request, playlist_id):

        try:

            playlist = Playlist.objects.get(
                playlist_id=playlist_id,
                owner=request.user
            )

        except Playlist.DoesNotExist:

            return Response(
                {"error": "Playlist not found"},
                status=404
            )

        playlist.cover_mode = "auto"
        playlist.save()

        return Response({
            "message": "Reverted"
        })
    
class ReorderPlaylistTrackView(APIView):

    permission_classes = [IsAuthenticated]

    def post(
        self,
        request,
        playlist_id
    ):

        direction = request.data.get(
            "direction"
        )

        playlist_track_id = request.data.get(
            "playlist_track_id"
        )

        try:

            playlist = Playlist.objects.get(
                playlist_id=playlist_id,
                owner=request.user
            )

            current_track = (
                PlaylistTrack.objects.get(
                    playlist_track_id=
                    playlist_track_id,
                    playlist=playlist
                )
            )

        except (
            Playlist.DoesNotExist,
            PlaylistTrack.DoesNotExist
        ):

            return Response(
                {
                    "error":
                    "Track not found"
                },
                status=404
            )

        if direction == "up":

            swap_track = (
                PlaylistTrack.objects
                .filter(
                    playlist=playlist,
                    position=
                    current_track.position - 1
                )
                .first()
            )

        elif direction == "down":

            swap_track = (
                PlaylistTrack.objects
                .filter(
                    playlist=playlist,
                    position=
                    current_track.position + 1
                )
                .first()
            )

        else:

            return Response(
                {
                    "error":
                    "Invalid direction"
                },
                status=400
            )

        if not swap_track:

            return Response(
                {
                    "message":
                    "Nothing to reorder"
                }
            )

        with transaction.atomic():

            temp_position = 99999

            current_position = (
                current_track.position
            )

            swap_position = (
                swap_track.position
            )

            current_track.position = (
                temp_position
            )
            current_track.save()

            swap_track.position = (
                current_position
            )
            swap_track.save()

            current_track.position = (
                swap_position
            )
            current_track.save()

        return Response(
            {
                "message":
                "Playlist reordered successfully"
            }
        )