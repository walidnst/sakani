from rest_framework import serializers
from .models import Housing, HousingImage
from users.serializers import UserSerializer


class HousingImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = HousingImage
        fields = ['id', 'image_url', 'is_primary']


class HousingSerializer(serializers.ModelSerializer):
    owner = UserSerializer(read_only=True)
    images = HousingImageSerializer(many=True, read_only=True)
    is_favorited = serializers.SerializerMethodField()

    class Meta:
        model = Housing
        fields = [
            'id', 'title', 'description', 'city', 'address',
            'price', 'rooms', 'type', 'available',
            'owner', 'images', 'created_at', 'is_favorited'
        ]
        read_only_fields = ['owner', 'created_at']

    def get_is_favorited(self, obj):
        request = self.context.get('request')
        if not request or not request.user.is_authenticated:
            return False
        return obj.favorited_by.filter(user=request.user).exists()


class HousingCreateSerializer(serializers.ModelSerializer):
    images = serializers.ListField(
        child=serializers.ImageField(),
        write_only=True,
        required=False
    )

    class Meta:
        model = Housing
        fields = [
            'title', 'description', 'city', 'address',
            'price', 'rooms', 'type', 'available', 'images'
        ]

    def create(self, validated_data):
        images = validated_data.pop('images', [])
        housing = Housing.objects.create(**validated_data)

        import cloudinary.uploader
        for i, image in enumerate(images):
            result = cloudinary.uploader.upload(image)
            HousingImage.objects.create(
                housing=housing,
                image_url=result['secure_url'],
                is_primary=(i == 0)
            )
        return housing

    def update(self, instance, validated_data):
        validated_data.pop('images', [])
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        return instance