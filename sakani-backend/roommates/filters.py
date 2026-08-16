from django_filters import rest_framework as filters
from .models import RoommatePost


class RoommatePostFilter(filters.FilterSet):
    min_budget = filters.NumberFilter(field_name='budget', lookup_expr='gte')
    max_budget = filters.NumberFilter(field_name='budget', lookup_expr='lte')
    city = filters.CharFilter(field_name='city', lookup_expr='exact')
    gender_preference = filters.CharFilter(field_name='gender_preference', lookup_expr='exact')
    smoker_preference = filters.BooleanFilter(field_name='smoker_preference')

    class Meta:
        model = RoommatePost
        fields = ['city', 'gender_preference', 'smoker_preference', 'min_budget', 'max_budget']