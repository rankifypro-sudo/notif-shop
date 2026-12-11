"""
ارسال پیامک — درایور قابل تعویض (کد تایید و پیام‌های تراکنشی مثل ثبت/لغو سفارش).

- SMS_DRIVER=console  (پیش‌فرض): پیامک چاپ/لاگ می‌شود؛ برای توسعه بدون سرویس بیرونی.
- SMS_DRIVER=kavenegar: ارسال واقعی از طریق Kavenegar (نیازمند KAVENEGAR_API_KEY و KAVENEGAR_SENDER).
- SMS_DRIVER=smsir (مستندات https://sms.ir/rest-api): ارسال واقعی از طریق SMS.ir
  * اگر SMSIR_TEMPLATE_ID تنظیم شده باشد، پیامک‌های کد تایید (OTP) با /v1/send/verify
    (خط خدماتی — ارسال حتی به لیست سیاه) ارسال می‌شوند و پارامتر قالب باید CODE باشد.
  * در غیر این صورت /v1/send/bulk با خط اختصاصی (SMSIR_LINE_NUMBER) استفاده می‌شود.
  * احراز هویت: هدر X-API-KEY (SMSIR_API_KEY)
"""
import json
import logging
import os
import urllib.parse
import urllib.request

logger = logging.getLogger("sms")


def _console(phone: str, text: str) -> bool:
    # در حالت توسعه، متن کامل پیامک (شامل کد تایید) در لاگ ظاهر می‌شود
    print(f"📨 [SMS-console] به {phone}: {text}")
    logger.info("SMS(console) to %s: %s", phone, text)
    return True


def _smsir_config():
    from apps.common import site_settings
    cfg = site_settings.effective_smsir_config()
    return cfg["api_key"], cfg["line_number"], cfg["template_id"]


def _smsir(phone: str, text: str) -> bool:
    """ارسال ساده از خط اختصاصی (bulk)."""
    api_key, line_number, _ = _smsir_config()
    if not api_key or not line_number:
        logger.warning("SMSIR_API_KEY / SMSIR_LINE_NUMBER تنظیم نشده‌اند؛ پیامک در کنسول چاپ می‌شود")
        return _console(phone, text)
    try:
        line = int(line_number)
    except ValueError:
        logger.error("SMSIR_LINE_NUMBER باید عدد باشد، مقدار فعلی: %r", line_number)
        return False
    payload = {"lineNumber": line, "messageText": text, "mobiles": [phone]}
    req = urllib.request.Request(
        "https://api.sms.ir/v1/send/bulk",
        data=json.dumps(payload).encode(),
        headers={"X-API-KEY": api_key, "Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=8) as resp:
            body = json.loads(resp.read().decode() or "{}")
            ok = resp.status < 400 and (body.get("status") in (1, "1", None))
            logger.info("sms.ir bulk → %s (status=%s)", resp.status, body.get("status"))
            return ok
    except Exception as exc:
        logger.error("ارسال sms.ir شکست خورد: %s", exc)
        return False


def _smsir_verify(phone: str, code: str) -> bool:
    """ارسال کد تایید با قالب از پیش‌ثبت‌شده (خط خدماتی — حتی لیست سیاه)."""
    api_key, _, template_id = _smsir_config()
    if not api_key:
        logger.warning("SMSIR_API_KEY تنظیم نشده است؛ پیامک در کنسول چاپ می‌شود")
        return _console(phone, f"کد تایید نوتیف: {code}")
    try:
        template = int(template_id)
    except ValueError:
        logger.error("SMSIR_TEMPLATE_ID باید عدد باشد")
        return False
    payload = {
        "mobile": phone,
        "templateId": template,
        "parameters": [{"name": "CODE", "value": str(code)}],
    }
    req = urllib.request.Request(
        "https://api.sms.ir/v1/send/verify",
        data=json.dumps(payload).encode(),
        headers={"X-API-KEY": api_key, "Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=8) as resp:
            body = json.loads(resp.read().decode() or "{}")
            ok = resp.status < 400 and (body.get("status") in (1, "1", None))
            logger.info("sms.ir verify → %s (status=%s)", resp.status, body.get("status"))
            return ok
    except Exception as exc:
        logger.error("ارسال verify sms.ir شکست خورد: %s", exc)
        return False


def _kavenegar(phone: str, text: str) -> bool:
    api_key = os.environ.get("KAVENEGAR_API_KEY", "").strip()
    sender = os.environ.get("KAVENEGAR_SENDER", "").strip()
    if not api_key:
        logger.warning("KAVENEGAR_API_KEY تنظیم نشده است؛ به‌جای آن پیامک در کنسول چاپ می‌شود")
        return _console(phone, text)
    payload = {"receptor": phone, "message": text}
    if sender:
        payload["sender"] = sender
    url = f"https://api.kavenegar.com/v1/{api_key}/sms/send.json"
    data = urllib.parse.urlencode(payload).encode()
    try:
        with urllib.request.urlopen(urllib.request.Request(url, data=data, method="POST"), timeout=8) as resp:
            logger.info("Kavenegar response: %s", resp.status)
            return resp.status < 400
    except Exception as exc:  # خطای شبکه/سرویس نباید API را ۵۰۰ کند
        logger.error("ارسال پیامک شکست خورد: %s", exc)
        return False


def send_sms(phone: str, text: str) -> bool:
    """ارسال پیامک؛ True یعنی موفق (یا در حالت کنسول: چاپ شد)."""
    from apps.common import site_settings
    driver = site_settings.effective_sms_driver()
    if driver == "kavenegar":
        return _kavenegar(phone, text)
    if driver == "smsir":
        return _smsir(phone, text)
    return _console(phone, text)


def send_otp_sms(phone: str, code: str) -> bool:
    """ارسال کد تایید — در حالت sms.ir با قالب خدماتی (verify) اگر template تنظیم باشد."""
    from apps.common import site_settings
    driver = site_settings.effective_sms_driver()
    if driver == "smsir" and site_settings.effective_smsir_config()["template_id"]:
        return _smsir_verify(phone, code)
    return send_sms(phone, f"کد تایید نوتیف: {code}\nاین کد تا ۵ دقیقه معتبر است.")
