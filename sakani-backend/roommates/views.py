from django.shortcuts import render

from rest_framework import generics, permissions, filters, status
from rest_framework.views import APIView
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from .models import RoommatePost, RoommateRequest
from .serializers import (
    RoommatePostSerializer, RoommatePostCreateSerializer,
    RoommateRequestSerializer, RoommateRequestCreateSerializer,
)
from .filters import RoommatePostFilter
from notifications.services import create_notification


class IsOwnerOrReadOnly(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return obj.owner == request.user


class RoommatePostListCreateView(generics.ListCreateAPIView):
    queryset = RoommatePost.objects.filter(is_active=True)
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_class = RoommatePostFilter
    search_fields = ['title', 'description', 'city']
    ordering_fields = ['budget', 'created_at']
    ordering = ['-created_at']

    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return RoommatePostCreateSerializer
        return RoommatePostSerializer

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)


class RoommatePostDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = RoommatePost.objects.all()

    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated(), IsOwnerOrReadOnly()]

    def get_serializer_class(self):
        if self.request.method in ['PUT', 'PATCH']:
            return RoommatePostCreateSerializer
        return RoommatePostSerializer


class MyRoommatePostListView(generics.ListAPIView):
    serializer_class = RoommatePostSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return RoommatePost.objects.filter(owner=self.request.user)


class RoommateRequestCreateView(generics.CreateAPIView):
    serializer_class = RoommateRequestCreateSerializer
    permission_classes = [permissions.IsAuthenticated]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        roommate_request = serializer.save(sender=request.user)

        create_notification(
            user=roommate_request.post.owner,
            type='roommate',
            title='Nouvelle demande de colocation',
            body=f'{request.user.first_name} souhaite vous rejoindre pour "{roommate_request.post.title}"',
        )

        output_serializer = RoommateRequestSerializer(roommate_request)
        return Response(output_serializer.data, status=status.HTTP_201_CREATED)


class ReceivedRoommateRequestsView(generics.ListAPIView):
    serializer_class = RoommateRequestSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return RoommateRequest.objects.filter(post__owner=self.request.user)


class SentRoommateRequestsView(generics.ListAPIView):
    serializer_class = RoommateRequestSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return RoommateRequest.objects.filter(sender=self.request.user)


class RespondRoommateRequestView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def patch(self, request, pk):
        try:
            roommate_request = RoommateRequest.objects.get(pk=pk)
        except RoommateRequest.DoesNotExist:
            return Response({'error': 'Demande introuvable'}, status=status.HTTP_404_NOT_FOUND)

        if roommate_request.post.owner != request.user:
            return Response({'error': 'Non autorisé'}, status=status.HTTP_403_FORBIDDEN)

        new_status = request.data.get('status')
        if new_status not in ['accepted', 'rejected']:
            return Response(
                {'error': 'Statut invalide, attendu: accepted ou rejected'},
                status=status.HTTP_400_BAD_REQUEST
            )

        roommate_request.status = new_status
        roommate_request.save()

        status_label = 'acceptée' if new_status == 'accepted' else 'refusée'
        create_notification(
            user=roommate_request.sender,
            type='roommate',
            title=f'Demande {status_label}',
            body=f'Votre demande pour "{roommate_request.post.title}" a été {status_label}',
        )

        serializer = RoommateRequestSerializer(roommate_request)
        return Response(serializer.data, status=status.HTTP_200_OK)