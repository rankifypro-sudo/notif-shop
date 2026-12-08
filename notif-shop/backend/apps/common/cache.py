"""
لایهٔ کش مشترک — روی django.core.cache سوار است (Redis وقتی در دسترس باشد، وگرنه locmem).
همهٔ توابع در نبود/خرابی کش بدون خطا کار می‌کنند (fallback ایمن).
"""
from typing import Any, Iterable

from django.core.cache import cache
from django.conf import settings


def cache_get(key: str) -> Any | None:
    """خواندن از کش؛ None یعنی miss یا خطای کش (هر دو یعنی «از DB بخوان»)."""
    try:
        return cache.get(key)
    except Exception:
        return None


def cache_set(key: str, value: Any, ttl: int | None = None) -> bool:
    """نوشتن در کش با TTL؛ False یعنی نوشتن ممکن نشد (ایمن نادیده گرفته می‌شود)."""
    try:
        cache.set(key, value, timeout=ttl or settings.CACHE_DEFAULT_TTL)
        return True
    except Exception:
        return False


def cache_delete(keys) -> bool:
    """حذف یک کلید یا لیستی از کلیدها (الگوی * پشتیبانی نمی‌شود؛ کلیدها صریح‌اند)."""
    if isinstance(keys, str):
        keys = [keys]
    try:
        cache.delete_many(list(keys))
        return True
    except Exception:
        return False
