from django.urls import path
from .views import FavoriteListCreateView, FavoriteToggleView

urlpatterns = [
    path('', FavoriteListCreateView.as_view(), name='favorite-list'),
    path('toggle/', FavoriteToggleView.as_view(), name='favorite-toggle'),
]