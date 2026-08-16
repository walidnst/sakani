from rest_framework import generics, permissions, status, filters
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from django_filters.rest_framework import DjangoFilterBackend
from .models import Housing, HousingImage
from .serializers import HousingSerializer, HousingCreateSerializer, HousingImageSerializer
from .filters import HousingFilter

class HousingImageDetailView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def delete(self, request, housing_id, image_id):
        try:
            image = HousingImage.objects.get(id=image_id, housing_id=housing_id)
        except HousingImage.DoesNotExist:
            return Response({'error': 'Image introuvable'}, status=status.HTTP_404_NOT_FOUND)

        if image.housing.owner != request.user:
            return Response({'error': 'Non autorisé'}, status=status.HTTP_403_FORBIDDEN)

        # TODO: cleanup Cloudinary (nécessite de stocker le public_id sur HousingImage)
        image.delete()

        return Response(status=status.HTTP_204_NO_CONTENT) 
    
class IsOwnerOrReadOnly(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return obj.owner == request.user


class HousingListCreateView(generics.ListCreateAPIView):
    queryset = Housing.objects.filter(available=True)
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_class = HousingFilter
    search_fields = ['title', 'description', 'address', 'city']
    ordering_fields = ['price', 'created_at', 'rooms']
    ordering = ['-created_at']
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return HousingCreateSerializer
        return HousingSerializer

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)


class HousingDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Housing.objects.all()
    permission_classes = [IsOwnerOrReadOnly]

    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated(), IsOwnerOrReadOnly()]

    def get_serializer_class(self):
        if self.request.method in ['PUT', 'PATCH']:
            return HousingCreateSerializer
        return HousingSerializer


class MyHousingListView(generics.ListAPIView):
    serializer_class = HousingSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Housing.objects.filter(owner=self.request.user)


class HousingImageUploadView(APIView):
    parser_classes = [MultiPartParser, FormParser]
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, housing_id):
        try:
            housing = Housing.objects.get(id=housing_id, owner=request.user)
        except Housing.DoesNotExist:
            return Response({'error': 'Annonce introuvable'}, status=status.HTTP_404_NOT_FOUND)

        images = request.FILES.getlist('images')
        if not images:
            return Response({'error': 'Aucune image fournie'}, status=status.HTTP_400_BAD_REQUEST)

        import cloudinary.uploader
        uploaded = []
        for i, image in enumerate(images):
            result = cloudinary.uploader.upload(image)
            is_primary = not housing.images.exists() and i == 0
            img = HousingImage.objects.create(
                housing=housing,
                image_url=result['secure_url'],
                is_primary=is_primary
            )
            uploaded.append(HousingImageSerializer(img).data)

        return Response(uploaded, status=status.HTTP_201_CREATED)