from django.shortcuts import render
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, generics
from .serializers import (UserRegistrationSerializer,UserLoginSerializer,
ArtistProfileSerializer, ArtistProfileUpdateSerializer)
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.decorators import api_view, permission_classes
from .permissions import IsArtist
from .models import ArtistProfile
from rest_framework_simplejwt.tokens import RefreshToken

class UserRegistrationView(APIView):
    def post(self, request):
        serializer = UserRegistrationSerializer(
            data=request.data
        )
        if serializer.is_valid():
            serializer.save()
            return Response(
                {
                    "message": "User registered successfully"
                },
                status=status.HTTP_201_CREATED
            )
        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

class UserLoginView(APIView):

    def post(self, request):

        serializer = UserLoginSerializer(
            data=request.data
        )

        if serializer.is_valid():

            user = serializer.validated_data['user']

            refresh = RefreshToken.for_user(user)

            return Response(
                {
                    "message": "Login successful",

                    "access": str(
                        refresh.access_token
                    ),

                    "refresh": str(
                        refresh
                    ),

                    "username": user.username,

                    "role": user.role,
                },
                status=status.HTTP_200_OK
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )
    
class ProtectedView(APIView):
    permission_classes = [IsAuthenticated]
    def get(self, request):
        return Response({
            'message': 'You are authenticated!',
            'username': request.user.username,
            'role': request.user.role
        })

class ArtistOnlyView(APIView):
    permission_classes = [IsArtist]
    def get(self, request):
        return Response({
            'message': 'Welcome artist!',
            'artist': request.user.username
        })

class CreateArtistProfileView(APIView):
    permission_classes = [IsAuthenticated]
    def post(self, request):
        if hasattr(request.user, 'artist_profile'):
            return Response(
                {
                    "error": "Artist profile already exists"
                },
                status=status.HTTP_400_BAD_REQUEST
            )
        serializer = ArtistProfileSerializer(
            data=request.data
        )
        if serializer.is_valid():
            serializer.save(user=request.user)
            return Response(
                {
                    "message": "Artist profile created successfully",
                    "artist_profile": serializer.data
                },
                status=status.HTTP_201_CREATED
            )
        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

class MyArtistProfileView(APIView):
    permission_classes = [IsAuthenticated]
    def get(self, request):
        try:
            profile = request.user.artist_profile
        except ArtistProfile.DoesNotExist:
            return Response(
                {
                    "error": "Artist profile not found"
                },
                status=status.HTTP_404_NOT_FOUND
            )
        serializer = ArtistProfileSerializer(profile)
        return Response(serializer.data)

class UpdateArtistProfileView(APIView):
    permission_classes = [IsAuthenticated]
    def patch(self, request):
        try:
            profile = request.user.artist_profile
        except ArtistProfile.DoesNotExist:
            return Response(
                {
                    "error": "Artist profile not found"
                },
                status=status.HTTP_404_NOT_FOUND
            )
        serializer = ArtistProfileSerializer(
            profile,
            data=request.data,
            partial=True
        )
        if serializer.is_valid():
            serializer.save()
            return Response(
                {
                    "message": "Artist profile updated successfully",
                    "artist_profile": serializer.data
                }
            )
        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

class PublicArtistProfileView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, artist_id):

        try:
            artist = ArtistProfile.objects.get(
                artist_id=artist_id
            )

        except ArtistProfile.DoesNotExist:

            return Response(
                {
                    "error": "Artist not found"
                },
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = ArtistProfileSerializer(
            artist
        )

        return Response(
            serializer.data
        )
    
class ArtistProfileUpdateView(
    generics.UpdateAPIView
):
    serializer_class = (
        ArtistProfileUpdateSerializer
    )
    permission_classes = [
        IsAuthenticated
    ]
    def get_object(self):
        return (
            self.request.user
            .artist_profile
        )