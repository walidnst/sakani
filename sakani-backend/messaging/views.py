from django.shortcuts import render

from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db.models import Q
from .models import Conversation, Message
from .serializers import ConversationSerializer, MessageSerializer, MessageCreateSerializer
from users.models import User
from notifications.services import create_notification


class ConversationListCreateView(generics.ListAPIView):
    serializer_class = ConversationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        return Conversation.objects.filter(
            Q(participant_one=user) | Q(participant_two=user)
        )


class ConversationCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        other_user_id = request.data.get('user_id')
        if not other_user_id:
            return Response({'error': 'user_id requis'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            other_user = User.objects.get(id=other_user_id)
        except User.DoesNotExist:
            return Response({'error': 'Utilisateur introuvable'}, status=status.HTTP_404_NOT_FOUND)

        if other_user == request.user:
            return Response({'error': 'Impossible de créer une conversation avec vous-même'}, status=status.HTTP_400_BAD_REQUEST)

        conversation, created = Conversation.objects.get_or_create(
            participant_one=min(request.user, other_user, key=lambda u: u.id),
            participant_two=max(request.user, other_user, key=lambda u: u.id),
        )

        serializer = ConversationSerializer(conversation, context={'request': request})
        status_code = status.HTTP_201_CREATED if created else status.HTTP_200_OK
        return Response(serializer.data, status=status_code)


class MessageListView(generics.ListAPIView):
    serializer_class = MessageSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        conversation_id = self.kwargs['conversation_id']
        user = self.request.user
        try:
            conversation = Conversation.objects.get(
                id=conversation_id
            )
            if user not in [conversation.participant_one, conversation.participant_two]:
                return Message.objects.none()
            conversation.messages.exclude(sender=user).update(is_read=True)
            return conversation.messages.all()
        except Conversation.DoesNotExist:
            return Message.objects.none()


class MessageCreateView(generics.CreateAPIView):
    serializer_class = MessageCreateSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        conversation_id = self.kwargs['conversation_id']
        conversation = Conversation.objects.get(id=conversation_id)
        serializer.save(
            conversation=conversation,
            sender=self.request.user
        )

        recipient = (
            conversation.participant_two
            if conversation.participant_one == self.request.user
            else conversation.participant_one
        )

        create_notification(
            user=recipient,
            type='message',
            title='Nouveau message',
            body=f'{self.request.user.first_name} vous a envoyé un message',
        )