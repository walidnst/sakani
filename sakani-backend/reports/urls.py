from django.urls import path
from .views import ReportCreateView, ReportListView, ReportResolveView

urlpatterns = [
    path('', ReportCreateView.as_view(), name='report-create'),
    path('list/', ReportListView.as_view(), name='report-list'),
    path('<int:pk>/resolve/', ReportResolveView.as_view(), name='report-resolve'),
]