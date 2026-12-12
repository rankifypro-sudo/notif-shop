"""مجوزهای مشترک — معادل get_admin_user / get_current_user در FastAPI."""
from rest_framework.permissions import BasePermission


class IsAdminRole(BasePermission):
    """فقط کاربران ادمین (is_admin=True و فعال) به endpointهای مدیریتی دسترسی دارند."""

    message = "دسترسی ادمین لازم است"

    def has_permission(self, request, view):
        user = request.user
        return bool(user and getattr(user, "is_admin", False) and getattr(user, "is_active", False))


class IsActiveUser(BasePermission):
    """هر کاربر لاگین‌شدهٔ فعال — برای /auth/me و مشابه آن."""

    message = "ورود لازم است"

    def has_permission(self, request, view):
        user = request.user
        return bool(user and getattr(user, "is_active", False))
