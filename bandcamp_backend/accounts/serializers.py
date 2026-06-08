from rest_framework import serializers
from .models import User, ArtistProfile
from django.contrib.auth import authenticate
import json
class UserRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True,
        min_length=6
    )
    class Meta:
        model = User
        fields = [
            'username',
            'email',
            'password',
            'role'
        ]
    def create(self, validated_data):
        password = validated_data.pop(
            'password'
        )

        user = User(
            **validated_data
        )

        user.set_password(
            password
        )

        user.save()

        if user.role == "artist":

            ArtistProfile.objects.create(
                user=user,
                artist_name=user.username
            )

        return user

class UserLoginSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField(
        write_only=True
    )
    def validate(self, data):
        username = data.get('username')
        password = data.get('password')
        user = authenticate(
            username=username,
            password=password
        )
        if not user:
            raise serializers.ValidationError(
                "Invalid username or password"
            )
        data['user'] = user
        return data

class ArtistProfileSerializer(serializers.ModelSerializer):
    username = serializers.CharField(
        source='user.username',
        read_only=True
    )
    email = serializers.EmailField(
        source='user.email',
        read_only=True
    )
    class Meta:
        model = ArtistProfile
        fields = [
            'artist_id',
            'username',
            'email',
            'artist_name',
            'bio',
            'profile_image',
            'social_links',
            'created_at'
        ]
        read_only_fields = [
            'artist_id',
            'created_at'
        ]

class ArtistProfileUpdateSerializer(
    serializers.ModelSerializer
):

    class Meta:
        model = ArtistProfile

        fields = [
            "artist_name",
            "bio",
            "profile_image",
            "social_links",
        ]

    def validate_social_links(
        self,
        value
    ):

        if isinstance(
            value,
            str
        ):

            try:

                value = json.loads(
                    value
                )

            except Exception:

                raise serializers.ValidationError(
                    "Invalid social links format."
                )

        return value