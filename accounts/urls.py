from django.urls import path
from .views import ArtistOnlyView, ProtectedView, UserRegistrationView, UserLoginView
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
]