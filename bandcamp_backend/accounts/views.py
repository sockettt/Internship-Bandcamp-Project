from django.shortcuts import render
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, generics
from .serializers import (UserRegistrationSerializer,UserLoginSerializer,
ArtistProfileSerializer, ArtistProfileUpdateSerializer)
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.decorators import api_view, permission_classes
from .permissions import IsArtist
from .models import ArtistProfile, User
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError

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
        print("UPDATE VIEW HIT")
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

class MyAccountView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        return Response({

            "username":
            request.user.username,

            "email":
            request.user.email,

            "role":
            request.user.role

        })


class UpdateAccountView(APIView):

    permission_classes = [IsAuthenticated]

    def put(self, request):

        username = request.data.get(
            "username"
        )

        email = request.data.get(
            "email"
        )

        if not username:

            return Response(
                {
                    "error":
                    "Username cannot be empty."
                },
                status=400
            )

        if not email:

            return Response(
                {
                    "error":
                    "Email cannot be empty."
                },
                status=400
            )

        request.user.username = username
        request.user.email = email

        request.user.save()

        return Response({

            "message":
            "Account updated successfully."

        })


class ChangePasswordView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):

        current_password = request.data.get(
            "current_password"
        )

        new_password = request.data.get(
            "new_password"
        )

        confirm_password = request.data.get(
            "confirm_password"
        )

        if not current_password:

            return Response(
                {
                    "error":
                    "Current password field is empty. Please type in the current password."
                },
                status=400
            )

        if not new_password:

            return Response(
                {
                    "error":
                    "New password field is empty. Please type in the new password."
                },
                status=400
            )

        if not confirm_password:

            return Response(
                {
                    "error":
                    "Confirm password field is empty. Please type in the confirmed new password."
                },
                status=400
            )

        if not request.user.check_password(
            current_password
        ):

            return Response(
                {
                    "error":
                    "Wrong current password. Please try again."
                },
                status=400
            )

        if new_password != confirm_password:

            return Response(
                {
                    "error":
                    "New password and confirmed password are not the same. Please try again."
                },
                status=400
            )

        if current_password == new_password:

            return Response(
                {
                    "error":
                    "Current and new passwords are similar. Please try again."
                },
                status=400
            )

        try:

            validate_password(
                new_password,
                request.user
            )

        except ValidationError as e:

            return Response(
                {
                    "error":
                    e.messages[0]
                },
                status=400
            )

        request.user.set_password(
            new_password
        )

        request.user.save()

        return Response({

            "message":
            "Password changed successfully!"

        })


class ForgotPasswordView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):

        username = request.data.get(
            "username"
        )

        new_password = request.data.get(
            "new_password"
        )

        confirm_password = request.data.get(
            "confirm_password"
        )

        if not username:

            return Response(
                {
                    "error":
                    "Username field is empty."
                },
                status=400
            )

        if not new_password:

            return Response(
                {
                    "error":
                    "New password field is empty."
                },
                status=400
            )

        if not confirm_password:

            return Response(
                {
                    "error":
                    "Confirm password field is empty."
                },
                status=400
            )

        if new_password != confirm_password:

            return Response(
                {
                    "error":
                    "New password and confirmed password are not the same."
                },
                status=400
            )

        try:

            user = User.objects.get(
                username=username
            )

        except User.DoesNotExist:

            return Response(
                {
                    "error":
                    "Username not found."
                },
                status=404
            )

        try:

            validate_password(
                new_password,
                user
            )

        except ValidationError as e:

            return Response(
                {
                    "error":
                    e.messages[0]
                },
                status=400
            )

        user.set_password(
            new_password
        )

        user.save()

        return Response({

            "message":
            "Password changed successfully!"

        })
