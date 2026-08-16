from django.urls import path
from .views import (
    HousingListCreateView,
    HousingDetailView,
    MyHousingListView,
    HousingImageUploadView,
    HousingImageDetailView,  # ← nouveau
)

urlpatterns = [
    path('', HousingListCreateView.as_view(), name='housing-list'),
    path('<int:pk>/', HousingDetailView.as_view(), name='housing-detail'),
    path('my/', MyHousingListView.as_view(), name='my-housings'),
    path('<int:housing_id>/images/', HousingImageUploadView.as_view(), name='housing-images'),
    path('<int:housing_id>/images/<int:image_id>/', HousingImageDetailView.as_view(), name='housing-image-detail'),  # ← nouveau
]