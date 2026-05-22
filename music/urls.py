from django.urls import path
from .views import (CreateTrackView, ArtistTrackListView,TrackDetailView, 
                    UpdateTrackView, DeleteTrackView, PublicTrackListView,
                    PublicTrackDetailView, StreamTrackView, ToggleLikeTrackView,
                    CreateCommentView, TrackCommentListView)
urlpatterns = [
    path(
        'tracks/create/',
        CreateTrackView.as_view(),
        name='create-track'
    ),
    path(
        'tracks/',
        ArtistTrackListView.as_view(),
        name='artist-track-list'
    ),
    path(
        'tracks/<uuid:track_id>/',
        TrackDetailView.as_view(),
        name='track-detail'
    ),
    path(
        'tracks/<uuid:track_id>/update/',
        UpdateTrackView.as_view(),
        name='update-track'
    ),
    path(
        'tracks/<uuid:track_id>/delete/',
        DeleteTrackView.as_view(),
        name='delete-track'
    ),
    path(
        'public/tracks/',
        PublicTrackListView.as_view(),
        name='public-track-list'
    ),
    path(
        'public/tracks/<uuid:track_id>/',
        PublicTrackDetailView.as_view(),
        name='public-track-detail'
    ),
    path(
        'tracks/<uuid:track_id>/stream/',
        StreamTrackView.as_view(),
        name='stream-track'
    ),
    path(
        'tracks/<uuid:track_id>/like/',
        ToggleLikeTrackView.as_view(),
        name='toggle-like-track'
    ),
    path(
        'tracks/<uuid:track_id>/comments/',
        TrackCommentListView.as_view(),
        name='track-comments'
    ),
    path(
        'tracks/<uuid:track_id>/comment/',
        CreateCommentView.as_view(),
        name='create-comment'
    ),
]