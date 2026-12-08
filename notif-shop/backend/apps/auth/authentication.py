"""
احراز هویت DRF با Bearer Token (JWT).
اگر هدر Authorization نباشد → None (کاربر ناشناس)؛ اگر باشد ولی نامعتبر → 401.
"""
from rest_framework.authentication import BaseAuthentication
from rest_framework.exceptions import AuthenticationFailed

from apps.auth.services import decode_token
from apps.users.models import User


class JWTAuthentication(BaseAuthentication):
    keyword = "Bearer"

    def authenticate(self, request):
        header = request.headers.get("Authorization", "")
        if not header.startswith(self.keyword + " "):
            return None  # بدون credentials — مجوز endpoint تصمیم می‌گیرد (403)

        token = header.split(" ", 1)[1].strip()
        payload = decode_token(token)
        if not payload:
            raise AuthenticationFailed("توکن نامعتبر یا منقضی شده است")

        try:
            user = User.objects.get(pk=int(payload.get("sub", 0)))
        except (User.DoesNotExist, TypeError, ValueError):
            raise AuthenticationFailed("کاربر یافت نشد یا غیرفعال است")
        if not user.is_active:
            raise AuthenticationFailed("کاربر یافت نشد یا غیرفعال است")
        return (user, token)
