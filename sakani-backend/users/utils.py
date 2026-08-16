import secrets
import string
from django.core.mail import send_mail
from django.conf import settings


def generate_reset_token():
    alphabet = string.ascii_letters + string.digits
    return ''.join(secrets.choice(alphabet) for _ in range(64))


def send_reset_email(email, token):
    reset_url = f"http://localhost:3002/reset-password?token={token}"
    send_mail(
        subject='Réinitialisation de votre mot de passe Sakani',
        message=f'''
Bonjour,

Vous avez demandé la réinitialisation de votre mot de passe Sakani.

Cliquez sur ce lien pour réinitialiser votre mot de passe :
{reset_url}

Ce lien expire dans 1 heure.

Si vous n'avez pas demandé cette réinitialisation, ignorez cet email.

L'équipe Sakani
        ''',
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[email],
        fail_silently=False,
    )


def send_verification_email(email, token):
    verify_url = f"http://localhost:3002/verify-email?token={token}"
    send_mail(
        subject='Vérifiez votre email Sakani',
        message=f'''
Bonjour,

Bienvenue sur Sakani ! Veuillez vérifier votre adresse email.

Cliquez sur ce lien pour vérifier votre email :
{verify_url}

Ce lien expire dans 24 heures.

L'équipe Sakani
        ''',
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[email],
        fail_silently=False,
    )