from .models import Notification


def create_notification(user, type, title, body):
    """
    Crée une notification pour un utilisateur.
    Centralise la logique pour éviter la duplication entre les apps
    (messaging, roommates, housing, etc.)
    """
    return Notification.objects.create(
        user=user,
        type=type,
        title=title,
        body=body,
    )