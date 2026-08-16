from rest_framework import serializers
from .models import Report
from users.serializers import UserSerializer


class ReportSerializer(serializers.ModelSerializer):
    reporter = UserSerializer(read_only=True)
    reported_user = UserSerializer(read_only=True)
    reported_housing_title = serializers.CharField(source='reported_housing.title', read_only=True)
    reported_roommate_post_title = serializers.CharField(source='reported_roommate_post.title', read_only=True)

    class Meta:
        model = Report
        fields = [
            'id', 'reporter', 'reported_user',
            'reported_housing', 'reported_housing_title',
            'reported_roommate_post', 'reported_roommate_post_title',
            'reason', 'description', 'is_resolved', 'created_at',
        ]
        read_only_fields = ['reporter', 'is_resolved', 'created_at']


class ReportCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Report
        fields = [
            'reported_user', 'reported_housing', 'reported_roommate_post',
            'reason', 'description',
        ]

    def validate(self, data):
        targets = [
            data.get('reported_user'),
            data.get('reported_housing'),
            data.get('reported_roommate_post'),
        ]
        filled = [t for t in targets if t is not None]

        if len(filled) != 1:
            raise serializers.ValidationError(
                "Un signalement doit cibler exactement un élément (utilisateur, logement ou annonce coloc)."
            )

        request = self.context['request']
        target = filled[0]

        # Empêcher de se signaler soi-même
        if data.get('reported_user') == request.user:
            raise serializers.ValidationError("Vous ne pouvez pas vous signaler vous-même.")

        # Empêcher de signaler sa propre annonce
        if data.get('reported_housing') and data['reported_housing'].owner == request.user:
            raise serializers.ValidationError("Vous ne pouvez pas signaler votre propre annonce.")

        if data.get('reported_roommate_post') and data['reported_roommate_post'].owner == request.user:
            raise serializers.ValidationError("Vous ne pouvez pas signaler votre propre annonce.")

        return data