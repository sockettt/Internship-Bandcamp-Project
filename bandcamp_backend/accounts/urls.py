from django.urls import path
from .views import (ArtistOnlyView, ChangePasswordView, ForgotPasswordView, MyAccountView, ProtectedView, UpdateAccountView, UserRegistrationView, UserLoginView,
CreateArtistProfileView, MyArtistProfileView, UpdateArtistProfileView, PublicArtistProfileView)
from rest_framework_simplejwt.views import TokenObtainPairView,TokenRefreshView
urlpatterns = [
    path(
        'register/',
        UserRegistrationView.as_view(),
        name='register'
    ),
    path(
        'login/',
        UserLoginView.as_view(),
        name='login'
    ),
    path(
        'token/',
        TokenObtainPairView.as_view(),
        name='token_obtain_pair'
    ),

    path(
        'token/refresh/',
        TokenRefreshView.as_view(),
        name='token_refresh'
    ),
    path('protected/', 
         ProtectedView.as_view()
    ),
    path('artist-only/', 
         ArtistOnlyView.as_view()
    ),
    path(
        'artist-profile/create/',
        CreateArtistProfileView.as_view(),
        name='create-artist-profile'
    ),
    path(
        'artist-profile/me/',
        MyArtistProfileView.as_view(),
        name='my-artist-profile'
    ),
    path(
        'artist-profile/update/',
        UpdateArtistProfileView.as_view(),
        name='update-artist-profile'
    ),
    path(
        'artists/<uuid:artist_id>/',
        PublicArtistProfileView.as_view(),
        name='public-artist-profile'
    ),
    path(
        "me/",
        MyAccountView.as_view()
    ),

    path(
        "me/update/",
        UpdateAccountView.as_view()
    ),

    path(
        "change-password/",
        ChangePasswordView.as_view()
    ),

    path(
        "forgot-password/",
        ForgotPasswordView.as_view()
    ),
]