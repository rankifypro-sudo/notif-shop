"""ارتباط با مدل هوش مصنوعی (سازگار با OpenAI) — با سقف مصرف روزانه."""
import json
import logging
import urllib.request
import urllib.error

from django.core.cache import cache

from . import settings as nsettings

logger = logging.getLogger("notifbot.llm")


def ready() -> bool:
    return nsettings.get_bool("notifbot_llm_enabled", True) and bool(nsettings.get_str("notifbot_api_key"))


def chat(messages: list, max_tokens: int = 600):
    """یک تماس چت‌کامپلیشن می‌زند؛ در صورت نبود کلید/سقف/خطا None برمی‌گرداند."""
    if not ready():
        return None
    cap = nsettings.get_int("notifbot_daily_cap", 1500)
    if cap > 0:
        from django.utils import timezone
        ck = f"notifbot_llm_{timezone.now().strftime('%Y%m%d')}"
        used = cache.get(ck) or 0
        if int(used) >= cap:
            logger.warning("سقف روزانهٔ LLM تمام شد (%s)", cap)
            return None
        cache.set(ck, int(used) + 1, timeout=60 * 60 * 26)

    payload = {
        "model": nsettings.get_str("notifbot_model", "gpt-4o-mini"),
        "temperature": nsettings.get_float("notifbot_temperature", 0.3),
        "max_tokens": int(max_tokens),
        "messages": messages,
    }
    url = nsettings.get_str("notifbot_base_url", "https://api.openai.com/v1").rstrip("/") + "/chat/completions"
    req = urllib.request.Request(
        url,
        data=json.dumps(payload, ensure_ascii=False).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {nsettings.get_str('notifbot_api_key')}",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=28) as resp:
            body = json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        detail = ""
        try:
            detail = exc.read().decode("utf-8")[:300]
        except Exception:
            pass
        logger.error("LLM HTTP %s: %s", exc.code, detail)
        from apps.common.models import SiteSetting
        SiteSetting.objects.update_or_create(key="notifbot_last_error", defaults={"value": f"HTTP {exc.code}: {detail}"})
        return None
    except Exception as exc:
        logger.error("LLM error: %s", exc)
        from apps.common.models import SiteSetting
        SiteSetting.objects.update_or_create(key="notifbot_last_error", defaults={"value": str(exc)[:300]})
        return None

    txt = (((body.get("choices") or [{}])[0].get("message") or {}).get("content")) if isinstance(body, dict) else None
    if not isinstance(txt, str) or not txt.strip():
        return None
    SiteSetting_cleanup()
    return txt.strip()


def SiteSetting_cleanup():
    try:
        from apps.common.models import SiteSetting
        SiteSetting.objects.filter(key="notifbot_last_error").delete()
    except Exception:
        pass


def test_connection():
    txt = chat([{"role": "user", "content": "فقط بنویس: ok"}], max_tokens=5)
    return txt is not None
