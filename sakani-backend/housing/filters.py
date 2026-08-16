from django_filters import rest_framework as filters
from .models import Housing


class HousingFilter(filters.FilterSet):
    min_price = filters.NumberFilter(field_name='price', lookup_expr='gte')
    max_price = filters.NumberFilter(field_name='price', lookup_expr='lte')
    city = filters.CharFilter(field_name='city', lookup_expr='exact')
    type = filters.CharFilter(field_name='type', lookup_expr='exact')
    rooms = filters.NumberFilter(field_name='rooms', lookup_expr='exact')
    available = filters.BooleanFilter(field_name='available')

    class Meta:
        model = Housing
        fields = ['city', 'type', 'rooms', 'available', 'min_price', 'max_price']


        