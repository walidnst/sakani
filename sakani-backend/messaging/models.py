from django.db import models

from django.db import models
from users.models import User


class Conversation(models.Model):
    participant_one = models.ForeignKey(
        User, on_delete=models.CASCADE, related_name='conversations_as_one'
    )
    participant_two = models.ForeignKey(
        User, on_delete=models.CASCADE, related_name='conversations_as_two'
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ['participant_one', 'participant_two']
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.participant_one.email} & {self.participant_two.email}'

    def get_other_participant(self, user):
        if self.participant_one == user:
            return self.participant_two
        return self.participant_one


class Message(models.Model):
    conversation = models.ForeignKey(
        Conversation, on_delete=models.CASCADE, related_name='messages'
    )
    sender = models.ForeignKey(
        User, on_delete=models.CASCADE, related_name='sent_messages'
    )
    content = models.TextField()
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['created_at']

    def __str__(self):
        return f'{self.sender.email}: {self.content[:50]}'