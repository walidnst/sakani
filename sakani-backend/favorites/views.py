from rest_framework import generics, permissions, status
from rest_framework.views import APIView
from rest_framework.response import Response
from .models import Favorite
from .serializers import FavoriteSerializer, FavoriteCreateSerializer


class FavoriteListCreateView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Favorite.objects.filter(user=self.request.user)

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return FavoriteCreateSerializer
        return FavoriteSerializer

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class FavoriteToggleView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        housing_id = request.data.get('housing')
        roommate_post_id = request.data.get('roommate_post')

        if bool(housing_id) == bool(roommate_post_id):
            return Response(
                {'error': 'Fournir exactement un id de logement ou de coloc.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        filters = {'user': request.user}
        if housing_id:
            filters['housing_id'] = housing_id
        else:
            filters['roommate_post_id'] = roommate_post_id

        existing = Favorite.objects.filter(**filters).first()

        if existing:
            existing.delete()
            return Response({'favorited': False}, status=status.HTTP_200_OK)
        else:
            favorite = Favorite.objects.create(**filters)
            return Response({'favorited': True}, status=status.HTTP_201_CREATED)