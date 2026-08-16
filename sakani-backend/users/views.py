from django.shortcuts import render

from rest_framework import generics, status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from .models import Profile
from .serializers import RegisterSerializer, UserSerializer, ProfileSerializer, ProfileUpdateSerializer


class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        refresh = RefreshToken.for_user(user)

        # Envoyer email de vérification
        try:
            token = generate_reset_token()
            EmailVerificationToken.objects.create(user=user, token=token)
            send_verification_email(user.email, token)
        except Exception:
            pass

        return Response({
            'user': UserSerializer(user).data,
            'access': str(refresh.access_token),
            'refresh': str(refresh),
        }, status=status.HTTP_201_CREATED)


class LogoutView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        try:
            refresh_token = request.data['refresh']
            token = RefreshToken(refresh_token)
            token.blacklist()
            return Response({'message': 'Déconnexion réussie'}, status=status.HTTP_200_OK)
        except Exception:
            return Response({'error': 'Token invalide'}, status=status.HTTP_400_BAD_REQUEST)


class MeView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data)


class ProfileView(generics.RetrieveUpdateAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def get_serializer_class(self):
        if self.request.method in ['PUT', 'PATCH']:
            return ProfileUpdateSerializer
        return ProfileSerializer

    def get_object(self):
        return self.request.user.profile

from .models import User, Profile, PasswordResetToken, EmailVerificationToken
from .utils import generate_reset_token, send_reset_email, send_verification_email
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError


class ForgotPasswordView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        email = request.data.get('email')
        if not email:
            return Response({'error': 'Email requis'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            user = User.objects.get(email=email)
            token = generate_reset_token()
            PasswordResetToken.objects.create(user=user, token=token)
            send_reset_email(email, token)
            return Response({'message': 'Email de réinitialisation envoyé'})
        except User.DoesNotExist:
            return Response({'message': 'Si cet email existe, vous recevrez un lien'})


class ResetPasswordView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        token = request.data.get('token')
        password = request.data.get('password')

        if not token or not password:
            return Response({'error': 'Token et mot de passe requis'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            reset_token = PasswordResetToken.objects.get(token=token)
            if not reset_token.is_valid():
                return Response({'error': 'Token expiré ou déjà utilisé'}, status=status.HTTP_400_BAD_REQUEST)

            try:
                validate_password(password, reset_token.user)
            except ValidationError as e:
                return Response({'error': list(e.messages)}, status=status.HTTP_400_BAD_REQUEST)

            reset_token.user.set_password(password)
            reset_token.user.save()
            reset_token.is_used = True
            reset_token.save()

            return Response({'message': 'Mot de passe réinitialisé avec succès'})
        except PasswordResetToken.DoesNotExist:
            return Response({'error': 'Token invalide'}, status=status.HTTP_400_BAD_REQUEST)


class SendVerificationEmailView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        user = request.user
        if user.is_verified:
            return Response({'message': 'Email déjà vérifié'})

        token = generate_reset_token()
        EmailVerificationToken.objects.create(user=user, token=token)
        send_verification_email(user.email, token)
        return Response({'message': 'Email de vérification envoyé'})


class VerifyEmailView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        token = request.data.get('token')
        if not token:
            return Response({'error': 'Token requis'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            verify_token = EmailVerificationToken.objects.get(token=token)
            if not verify_token.is_valid():
                return Response({'error': 'Token expiré'}, status=status.HTTP_400_BAD_REQUEST)

            verify_token.user.is_verified = True
            verify_token.user.save()
            verify_token.is_used = True
            verify_token.save()

            return Response({'message': 'Email vérifié avec succès'})
        except EmailVerificationToken.DoesNotExist:
            return Response({'error': 'Token invalide'}, status=status.HTTP_400_BAD_REQUEST)