from rest_framework import serializers
from .models import User
from django.contrib.auth import authenticate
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
        password = validated_data.pop('password')
        user = User(**validated_data)
        user.set_password(password)
        user.save()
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