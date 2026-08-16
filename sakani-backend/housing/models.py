from django.db import models
from django.db import models
from users.models import User


class Housing(models.Model):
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

    TYPE_CHOICES = [
        ('appartement', 'Appartement'),
        ('chambre', 'Chambre'),
        ('studio', 'Studio'),
        ('villa', 'Villa'),
        ('maison', 'Maison'),
    ]

    owner = models.ForeignKey(User, on_delete=models.CASCADE, related_name='housings')
    title = models.CharField(max_length=200)
    description = models.TextField()
    city = models.CharField(max_length=50, choices=CITY_CHOICES)
    address = models.CharField(max_length=300)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    rooms = models.PositiveIntegerField(default=1)
    type = models.CharField(max_length=20, choices=TYPE_CHOICES, default='appartement')
    available = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.title} - {self.city}'


class HousingImage(models.Model):
    housing = models.ForeignKey(Housing, on_delete=models.CASCADE, related_name='images')
    image_url = models.URLField()
    is_primary = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'Image de {self.housing.title}'