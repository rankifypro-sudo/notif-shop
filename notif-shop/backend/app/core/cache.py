"""
لایه کش ردیس — به‌صورت اختیاری و با fallback ایمن.
اگر ردیس در دسترس نباشد، توابع بدون خطا از روی DB سرو می‌دهند (کش نادیده گرفته می‌شود).
"""
import json
from typing import Any, Optional

from app.core.config import settings

try:
    import redis
    from redis.exceptions import RedisError
except Exception:  # pragma: no cover - redis ممکن است نصب نباشد
    redis = None
    RedisError = Exception

_client = None  # اتصال lazy ساخته می‌شود تا ایمپورت ماژول هیچ‌وقت کرش نکند


def get_redis():
    """اتصال به ردیس را برمی‌گرداند؛ در صورت شکست None."""
    global _client
    if _client is not None:
        return _client
    if redis is None:
        return None
    try:
        client = redis.from_url(settings.REDIS_URL, decode_responses=True, socket_timeout=1.5)
        client.ping()
        _client = client
        return _client
    except Exception:
        return None


def cache_get(key: str) -> Optional[Any]:
    """خواندن JSON از کش؛ None یعنی miss."""
    client = get_redis()
    if client is None:
        return None
    try:
        raw = client.get(key)
        return json.loads(raw) if raw else None
    except RedisError:
        return None


def cache_set(key: str, value: Any, ttl: int | None = None) -> bool:
    """نوشتن JSON در کش با TTL."""
    client = get_redis()
    if client is None:
        return False
    try:
        client.setex(key, ttl or settings.CACHE_DEFAULT_TTL, json.dumps(value, ensure_ascii=False, default=str))
        return True
    except RedisError:
        return False


def cache_delete(pattern: str) -> bool:
    """حذف کلیدها بر اساس الگو (مثلاً 'dashboard:*')."""
    client = get_redis()
    if client is None:
        return False
    try:
        keys = list(client.scan_iter(match=pattern))
        if keys:
            client.delete(*keys)
        return True
    except RedisError:
        return False
