"""
چت سایت نوتیف — دو کانال:
1) ai      : دستیار فروش هوشمند (متصل به GapGPT — api.gapgpt.app، سازگار با OpenAI)
2) support : پل ارتباطی پشتیبان آنلاین از طریق «بازوی بله» (کاربر در سایت پیام می‌دهد،
             پشتیبان در بله پاسخ می‌دهد — پاسخ به‌صورت reply روی پیام کاربر در بله)

بدون کلید/توکن، همه‌چیز حالت کنسول دارد و سایت کرش نمی‌کند.
"""
import json
import logging
import os
import re
import urllib.request

from apps.common.bale import bale_get_updates, bale_send
from apps.common.exceptions import BusinessRuleError
from apps.crm.models import ChatMessage, ChatSession, ChatState
from apps.products.models import Product

logger = logging.getLogger("crm.chat")

SESSION_RE = re.compile(r"^[A-Za-z0-9_\-]{8,64}$")
MAX_MSG_LEN = 1500
HISTORY_LIMIT = 12

AI_SYSTEM_PROMPT = (
    "تو «دستیار فروش فروشگاه اینترنتی نوتیف» هستی — فروشگاه موبایل و لوازم جانبی.\n"
    "قوانین:\n"
    "- فقط درباره محصولات، قیمت‌ها، ارسال، گارانتی و خرید از نوتیف پاسخ بده.\n"
    "- پاسخ‌ها کوتاه (حداکثر ۳-۴ جمله)، دوستانه و به فارسی باشد.\n"
    "- اگر مطمئن نیستی، کاربر را به صفحهٔ تماس یا تب «پشتیبان آنلاین» راهنمایی کن.\n"
    "- هرگز اطلاعات ساختگی قیمت/موجودی نساز؛ فقط از لیست محصولات زیر استفاده کن.\n"
)

AI_FALLBACK = (
    "در حال حاضر دستیار هوشمند موقناً در دسترس نیست. "
    "می‌توانید از تب «پشتیبان آنلاین» (پیام در بله) سؤال خود را بپرسید."
)


def _check_session_key(session_key: str) -> str:
    key = (session_key or "").strip()
    if not SESSION_RE.fullmatch(key):
        raise BusinessRuleError("شناسهٔ نشست نامعتبر است", 400)
    return key


def _check_message(message: str) -> str:
    text = (message or "").strip()
    if not text:
        raise BusinessRuleError("پیام نمی‌تواند خالی باشد", 400)
    if len(text) > MAX_MSG_LEN:
        raise BusinessRuleError(f"پیام حداکثر {MAX_MSG_LEN} کاراکتر می‌تواند باشد", 400)
    return text


def get_or_create_session(session_key: str, name: str = "", phone: str = "") -> ChatSession:
    session, _ = ChatSession.objects.get_or_create(session_key=session_key)
    changed = []
    name = (name or "").strip()[:120]
    phone = (phone or "").strip()[:20]
    if name and name != session.name:
        session.name = name
        changed.append("name")
    if phone and phone != session.phone:
        session.phone = phone
        changed.append("phone")
    if changed:
        session.save(update_fields=[*changed, "updated_at"])
    return session


# ─── GapGPT ──────────────────────────────────────────────────
def _catalog_context() -> str:
    products = (Product.objects.filter(is_active=True)
                .order_by("-is_featured", "-is_new", "-created_at")[:12])
    if not products:
        return ""
    lines = []
    for p in products:
        flags = []
        if p.discount:
            flags.append(f"{p.discount}٪ تخفیف")
        if p.brand:
            flags.append(f"برند {p.brand}")
        suffix = f" ({'، '.join(flags)})" if flags else ""
        lines.append(f"- {p.name}: {p.price:,.0f} تومان{suffix}")
    return "\nمنتخب محصولات نوتیف:\n" + "\n".join(lines)


def _gapgpt_chat(messages: list[dict]) -> str | None:
    """فراخوانی GapGPT (سازگار با OpenAI)؛ در نبود کلید/خطا None برمی‌گرداند."""
    api_key = os.environ.get("GAPGPT_API_KEY", "").strip()
    if not api_key:
        print("🤖 [GAPGPT-console] کلید GAPGPT_API_KEY تنظیم نشده — پاسخ نمونه/fallback داده می‌شود")
        logger.info("GAPGPT_API_KEY تنظیم نشده است")
        return None
    base = os.environ.get("GAPGPT_BASE_URL", "https://api.gapgpt.app/v1").strip().rstrip("/")
    model = os.environ.get("GAPGPT_MODEL", "gpt-4o-mini").strip() or "gpt-4o-mini"
    payload = {"model": model, "messages": messages, "temperature": 0.6, "max_tokens": 600}
    req = urllib.request.Request(
        f"{base}/chat/completions",
        data=json.dumps(payload).encode(),
        headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=25) as resp:
            body = json.loads(resp.read().decode() or "{}")
        return (body["choices"][0]["message"]["content"] or "").strip() or None
    except Exception as exc:
        logger.error("GapGPT شکست خورد: %s", exc)
        return None


def send_ai(session_key: str, message: str) -> dict:
    key = _check_session_key(session_key)
    text = _check_message(message)
    session = get_or_create_session(key)
    ChatMessage.objects.create(session=session, channel="ai", sender="user", text=text)

    history = list(session.messages.filter(channel="ai").order_by("-created_at")[:HISTORY_LIMIT])
    history.reverse()
    messages = ([{"role": "system", "content": AI_SYSTEM_PROMPT + _catalog_context()}]
                + [{"role": "user" if m.sender == "user" else "assistant", "content": m.text}
                   for m in history])
    reply = _gapgpt_chat(messages)
    if reply is None:
        reply = AI_FALLBACK
    ChatMessage.objects.create(session=session, channel="ai", sender="ai", text=reply)
    return {"reply": reply, "source": "ai" if os.environ.get("GAPGPT_API_KEY", "").strip() else "fallback"}


# ─── پل پشتیبان آنلاین (بله) ─────────────────────────────────
def support_configured() -> bool:
    return bool(os.environ.get("BALE_BOT_TOKEN", "").strip()
                and os.environ.get("BALE_SUPPORT_CHAT_ID", "").strip())


def send_support(session_key: str, message: str, name: str = "", phone: str = "") -> dict:
    key = _check_session_key(session_key)
    text = _check_message(message)
    session = get_or_create_session(key, name=name, phone=phone)
    chat_id = os.environ.get("BALE_SUPPORT_CHAT_ID", "").strip()

    user_msg = ChatMessage.objects.create(session=session, channel="support", sender="user", text=text)
    who = session.name or "مهمان"
    contact = session.phone or "—"
    bale_text = (
        f"🔔 پیام جدید از سایت نوتیف\n"
        f"👤 {who} | 📞 {contact}\n"
        f"🔖 نشست: {session.session_key[:8]}\n"
        f"━━━━━━━━━━━━━━\n"
        f"{text}\n\n"
        f"↩️ برای پاسخ، روی همین پیام reply بزنید."
    )
    result = bale_send(chat_id, bale_text)
    if result and result.get("message_id"):
        user_msg.bale_message_id = result["message_id"]
        user_msg.save(update_fields=["bale_message_id"])

    if support_configured():
        info = "پیام شما به پشتیبانی (بله) ارسال شد؛ به‌زودی پاسخ داده می‌شود."
    else:
        info = "پیام شما ثبت شد؛ پشتیبانی بله هنوز روی سرور متصل نیست و پاسخ فقط پس از اتصال دریافت می‌شود."
    return {"message": info, "support_online": support_configured()}


def sync_support_replies() -> int:
    """آپدیت‌های بله را می‌خواند و پاسخ‌های reply‌شده را به چت سایت می‌آورد."""
    state, _ = ChatState.objects.get_or_create(key="bale_offset", defaults={"value": "0"})
    try:
        offset = int(state.value or "0")
    except ValueError:
        offset = 0
    updates = bale_get_updates(offset if offset > 0 else None)
    processed = 0
    max_id = offset - 1 if offset else None
    for upd in updates:
        update_id = upd.get("update_id")
        if update_id is None:
            continue
        max_id = update_id if max_id is None else max(max_id, update_id)
        msg = upd.get("message") or {}
        text = (msg.get("text") or "").strip()
        reply_to = (msg.get("reply_to_message") or {}).get("message_id")
        if not text or not reply_to:
            continue  # پیام‌های غیر‌reply را نادیده می‌گیریم
        original = (ChatMessage.objects
                    .filter(channel="support", sender="user", bale_message_id=reply_to)
                    .select_related("session").first())
        if not original:
            continue
        if ChatMessage.objects.filter(channel="support", sender="support", bale_message_id=update_id).exists():
            continue  # قبلاً پردازش شده
        ChatMessage.objects.create(session=original.session, channel="support",
                                   sender="support", text=text, bale_message_id=update_id)
        processed += 1
    if max_id is not None and updates:
        state.value = str(max_id + 1)
        state.save(update_fields=["value", "updated_at"])
    return processed


def list_messages(session_key: str, channel: str) -> list[dict]:
    key = _check_session_key(session_key)
    if channel not in ("ai", "support"):
        raise BusinessRuleError("کانال نامعتبر است", 400)
    if channel == "support":
        try:
            sync_support_replies()
        except Exception:
            logger.exception("sync بله ناموفق بود")
    session = ChatSession.objects.filter(session_key=key).first()
    if not session:
        return []
    return [
        {"id": m.id, "sender": m.sender, "text": m.text,
         "created_at": m.created_at.isoformat() if m.created_at else None}
        for m in session.messages.filter(channel=channel).order_by("created_at")
    ]
