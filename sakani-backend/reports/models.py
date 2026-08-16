from django.db import models
from django.core.exceptions import ValidationError
from users.models import User
from housing.models import Housing
from roommates.models import RoommatePost


class Report(models.Model):
    REASON_CHOICES = [
        ('spam', 'Spam ou publicité'),
        ('inappropriate', 'Contenu inapproprié'),
        ('scam', 'Arnaque suspectée'),
        ('fake', 'Fausse annonce'),
        ('harassment', 'Harcèlement'),
        ('other', 'Autre'),
    ]

    reporter = models.ForeignKey(User, on_delete=models.CASCADE, related_name='reports_made')
    reported_user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='reports_received', null=True, blank=True)
    reported_housing = models.ForeignKey(Housing, on_delete=models.CASCADE, null=True, blank=True)
    reported_roommate_post = models.ForeignKey(RoommatePost, on_delete=models.CASCADE, null=True, blank=True)
    reason = models.CharField(max_length=20, choices=REASON_CHOICES)
    description = models.TextField(blank=True)
    is_resolved = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def clean(self):
        targets = [self.reported_user, self.reported_housing, self.reported_roommate_post]
        filled = [t for t in targets if t is not None]
        if len(filled) != 1:
            raise ValidationError(
                "Un signalement doit cibler exactement un élément (utilisateur, logement ou annonce coloc)."
            )

    def __str__(self):
        target = self.reported_user or self.reported_housing or self.reported_roommate_post
        return f'Signalement de {self.reporter.email} sur {target} ({self.reason})'