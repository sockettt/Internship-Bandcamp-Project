from django.urls import path
from .views import CreateTrackView
urlpatterns = [
    path('tracks/create/', CreateTrackView.as_view()),
]