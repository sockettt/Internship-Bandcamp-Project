from django.shortcuts import render
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from .serializers import TrackSerializer
from .models import Track
from accounts.permissions import IsArtist
from rest_framework.parsers import MultiPartParser, FormParser

class CreateTrackView(APIView):
    permission_classes = [IsAuthenticated, IsArtist]
    parser_classes = [MultiPartParser, FormParser]
    def post(self, request):
        serializer = TrackSerializer(data=request.data)
        if serializer.is_valid():
            artist_profile = request.user.artist_profile
            track = Track.objects.create(
                artist=artist_profile,
                genre=serializer.validated_data.get('genre'),
                title=serializer.validated_data['title'],
                description=serializer.validated_data['description'],
                duration_seconds=serializer.validated_data['duration_seconds'],
                visibility_status=serializer.validated_data['visibility_status'],
                audio_file=serializer.validated_data.get('audio_file'),
            )
            return Response({
                'message': 'Track created successfully',
                'track_id': str(track.track_id),
                'title': track.title
            }, status=status.HTTP_201_CREATED)
        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )