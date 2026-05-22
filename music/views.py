from django.shortcuts import render
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated, AllowAny
from .serializers import TrackSerializer, UpdateTrackSerializer, CommentSerializer
from .models import Track, Comment
from accounts.permissions import IsArtist
from rest_framework.parsers import MultiPartParser, FormParser
from django.http import FileResponse
class CreateTrackView(APIView):
    permission_classes = [IsAuthenticated, IsArtist]
    parser_classes = [MultiPartParser, FormParser]
    def post(self, request):
        serializer = TrackSerializer(data=request.data)
        if serializer.is_valid():
            artist_profile = request.user.artist_profile
            track = serializer.save(
                artist=artist_profile
            )
            return Response({
                'message': 'Track created successfully',
                'track_id': str(track.track_id),
                'title': track.title,
                'duration_seconds': track.duration_seconds
            }, status=status.HTTP_201_CREATED)
        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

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
    def get(self, request, track_id):
        try:
            track = Track.objects.get(
                track_id=track_id,
                visibility_status='public'
            )
        except Track.DoesNotExist:
            return Response(
                {'error': 'Track not found'},
                status=status.HTTP_404_NOT_FOUND
            )
        serializer = TrackSerializer(track)
        return Response(serializer.data)

class StreamTrackView(APIView):
    permission_classes = []
    def get(self, request, track_id):
        try:
            track = Track.objects.get(
                track_id=track_id,
                visibility_status='public'
            )
            if not track.audio_file:
                return Response(
                    {'error': 'No audio file found'},
                    status=status.HTTP_404_NOT_FOUND
                )
            return FileResponse(
                track.audio_file.open('rb'),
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