from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('users.urls')),
    path('api/housing/', include('housing.urls')),
    path('api/reports/', include('reports.urls')),
    path('api/roommates/', include('roommates.urls')),
    path('api/messages/', include('messaging.urls')),
    path('api/favorites/', include('favorites.urls')),
    path('api/notifications/', include('notifications.urls')),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)