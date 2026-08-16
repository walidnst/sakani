from rest_framework import serializers
from .models import RoommatePost, RoommateRequest
from users.serializers import UserSerializer


class RoommatePostSerializer(serializers.ModelSerializer):
    owner = UserSerializer(read_only=True)
    is_favorited = serializers.SerializerMethodField()

    class Meta:
        model = RoommatePost
        fields = [
            'id', 'title', 'description', 'city', 'budget',
            'gender_preference', 'smoker_preference', 'is_active',
            'owner', 'created_at', 'is_favorited'
        ]
        read_only_fields = ['owner', 'created_at']

    def get_is_favorited(self, obj):
        request = self.context.get('request')
        if not request or not request.user.is_authenticated:
            return False
        return obj.favorited_by.filter(user=request.user).exists()


class RoommatePostCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = RoommatePost
        fields = [
            'title', 'description', 'city', 'budget',
            'gender_preference', 'smoker_preference', 'is_active'
        ]


class RoommateRequestSerializer(serializers.ModelSerializer):
    sender = UserSerializer(read_only=True)
    post_title = serializers.CharField(source='post.title', read_only=True)

    class Meta:
        model = RoommateRequest
        fields = [
            'id', 'post', 'post_title', 'sender', 'message',
            'status', 'created_at', 'updated_at'
        ]
        read_only_fields = ['sender', 'status', 'created_at', 'updated_at']


class RoommateRequestCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = RoommateRequest
        fields = ['post', 'message']

    def validate_post(self, value):
        request = self.context['request']
        if value.owner == request.user:
            raise serializers.ValidationError(
                "Vous ne pouvez pas envoyer une demande sur votre propre annonce."
            )
        if RoommateRequest.objects.filter(post=value, sender=request.user).exists():
            raise serializers.ValidationError(
                "Vous avez déjà envoyé une demande pour cette annonce."
            )
        return value