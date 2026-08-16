from rest_framework import serializers
from .models import Favorite


class FavoriteSerializer(serializers.ModelSerializer):
    housing_title = serializers.CharField(source='housing.title', read_only=True)
    housing_price = serializers.DecimalField(source='housing.price', max_digits=10, decimal_places=2, read_only=True)
    housing_city = serializers.CharField(source='housing.city', read_only=True)
    roommate_post_title = serializers.CharField(source='roommate_post.title', read_only=True)
    roommate_post_budget = serializers.DecimalField(source='roommate_post.budget', max_digits=10, decimal_places=2, read_only=True)
    roommate_post_city = serializers.CharField(source='roommate_post.city', read_only=True)

    class Meta:
        model = Favorite
        fields = [
            'id', 'housing', 'housing_title', 'housing_price', 'housing_city',
            'roommate_post', 'roommate_post_title', 'roommate_post_budget', 'roommate_post_city',
            'created_at',
        ]
        read_only_fields = ['created_at']


class FavoriteCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Favorite
        fields = ['housing', 'roommate_post']

    def validate(self, data):
        housing = data.get('housing')
        roommate_post = data.get('roommate_post')

        if bool(housing) == bool(roommate_post):
            raise serializers.ValidationError(
                "Un favori doit cibler exactement un logement ou une annonce coloc."
            )

        return data