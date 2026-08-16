from django.db import models

from django.db import models
from users.models import User


class RoommatePost(models.Model):
    CITY_CHOICES = [
        ('casablanca', 'Casablanca'),
        ('rabat', 'Rabat'),
        ('marrakech', 'Marrakech'),
        ('fes', 'Fès'),
        ('tanger', 'Tanger'),
        ('agadir', 'Agadir'),
        ('meknes', 'Meknès'),
        ('oujda', 'Oujda'),
        ('kenitra', 'Kénitra'),
        ('tetouan', 'Tétouan'),
        ('beni_mellal', 'Beni Mellal'),
        ('autre', 'Autre'),
    ]

    GENDER_CHOICES = [
        ('M', 'Homme'),
        ('F', 'Femme'),
        ('any', 'Peu importe'),
    ]

    owner = models.ForeignKey(User, on_delete=models.CASCADE, related_name='roommate_posts')
    title = models.CharField(max_length=200)
    description = models.TextField()
    city = models.CharField(max_length=50, choices=CITY_CHOICES)
    budget = models.DecimalField(max_digits=10, decimal_places=2)
    gender_preference = models.CharField(max_length=10, choices=GENDER_CHOICES, default='any')
    smoker_preference = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.title} - {self.city}'

class RoommateRequest(models.Model):
    STATUS_CHOICES = [
        ('pending', 'En attente'),
        ('accepted', 'Acceptée'),
        ('rejected', 'Refusée'),
    ]

    post = models.ForeignKey(RoommatePost, on_delete=models.CASCADE, related_name='requests')
    sender = models.ForeignKey(User, on_delete=models.CASCADE, related_name='sent_roommate_requests')
    message = models.TextField(blank=True)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='pending')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
        unique_together = ['post', 'sender']

    def __str__(self):
        return f'{self.sender} -> {self.post.title} ({self.status})'