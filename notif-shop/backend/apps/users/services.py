"""منطق کسب‌وکار کاربران — viewها فقط HTTP را می‌شناسند؛ تصمیم‌گیری اینجا انجام می‌شود."""
from django.db.models import Q

from apps.auth.services import hash_password
from apps.common.exceptions import BusinessRuleError
from apps.users.models import ADMIN_ROLES, User


def list_users(role: str | None = None, search: str | None = None):
    qs = User.objects.all()
    if role:
        if role in ADMIN_ROLES:
            qs = qs.filter(is_admin=True)
        else:
            qs = qs.filter(role=role)
    if search:
        qs = qs.filter(
            Q(full_name__icontains=search) | Q(email__icontains=search) | Q(phone__icontains=search)
        )
    return qs.order_by("-created_at")


def get_user(user_id: int) -> User:
    user = User.objects.filter(pk=user_id).first()
    if not user:
        raise BusinessRuleError("کاربر یافت نشد", 404)
    return user


def create_user(validated: dict) -> User:
    if User.objects.filter(email=validated["email"]).exists():
        raise BusinessRuleError("این ایمیل قبلاً ثبت شده است", 400)
    from apps.users.serializers import create_user_payload

    user = create_user_payload(validated)
    user.save()
    return user


def update_user(user_id: int, validated: dict) -> User:
    user = get_user(user_id)
    data = dict(validated)
    password = data.pop("password", None)
    if password:
        user.hashed_password = hash_password(password)
    if "role" in data:
        user.is_admin = data["role"] in ADMIN_ROLES
    for key, value in data.items():
        setattr(user, key, value)
    user.save()
    return user


def toggle_user(user_id: int) -> User:
    user = get_user(user_id)
    user.is_active = not user.is_active
    user.save(update_fields=["is_active", "updated_at"])
    return user


def delete_user(user_id: int) -> None:
    user = get_user(user_id)
    if user.is_admin:
        raise BusinessRuleError("کاربران ادمین را نمی‌توان حذف کرد", 403)
    user.delete()
