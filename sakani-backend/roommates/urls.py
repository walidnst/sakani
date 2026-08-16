from django.urls import path
from .views import (
    RoommatePostListCreateView,
    RoommatePostDetailView,
    MyRoommatePostListView,
    RoommateRequestCreateView,
    ReceivedRoommateRequestsView,
    SentRoommateRequestsView,
    RespondRoommateRequestView,
)

urlpatterns = [
    path('', RoommatePostListCreateView.as_view(), name='roommate-list'),
    path('<int:pk>/', RoommatePostDetailView.as_view(), name='roommate-detail'),
    path('my/', MyRoommatePostListView.as_view(), name='my-roommates'),
    path('requests/', RoommateRequestCreateView.as_view(), name='roommate-request-create'),
    path('requests/received/', ReceivedRoommateRequestsView.as_view(), name='roommate-requests-received'),
    path('requests/sent/', SentRoommateRequestsView.as_view(), name='roommate-requests-sent'),
    path('requests/<int:pk>/respond/', RespondRoommateRequestView.as_view(), name='roommate-request-respond'),
]