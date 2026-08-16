from django.urls import path
from .views import (
    ConversationListCreateView,
    ConversationCreateView,
    MessageListView,
    MessageCreateView,
)

urlpatterns = [
    path('conversations/', ConversationListCreateView.as_view(), name='conversations'),
    path('conversations/create/', ConversationCreateView.as_view(), name='conversation-create'),
    path('conversations/<int:conversation_id>/messages/', MessageListView.as_view(), name='messages'),
    path('conversations/<int:conversation_id>/messages/send/', MessageCreateView.as_view(), name='message-send'),
]