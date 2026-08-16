from django.db import models
from users.models import User
from housing.models import Housing
from roommates.models import RoommatePost


class Favorite(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='favorites')
    housing = models.ForeignKey(Housing, on_delete=models.CASCADE, null=True, blank=True, related_name='favorited_by')
    roommate_post = models.ForeignKey(RoommatePost, on_delete=models.CASCADE, null=True, blank=True, related_name='favorited_by')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
        unique_together = [['user', 'housing'], ['user', 'roommate_post']]

    def __str__(self):
        target = self.housing or self.roommate_post
        return f'{self.user.email} ♥ {target}'