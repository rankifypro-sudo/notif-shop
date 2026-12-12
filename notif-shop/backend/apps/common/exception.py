"""
Exception handler مشترک DRF — خروجی همهٔ خطاها را دقیقاً مثل FastAPI به شکل {"detail": …} درمی‌آورد.

- ValidationError (خطای اعتبارسنجی serializer/فیلدها) → 422
- BusinessRuleError → کد و پیام همان استثناء (۴۰۰/۴۰۴/۴۰۳/…)
- بقیهٔ استثناهای DRF → {"detail": پیام} با همان کد وضعیت
"""
from rest_framework.views import exception_handler as drf_exception_handler
from rest_framework.exceptions import Throttled, ValidationError
from rest_framework.response import Response


def _first_message(detail) -> str:
    """اولین پیام معنادار از ساختار خطای DRF (لیست/دیکشنری تو-در-تو) را استخراج می‌کند."""
    if isinstance(detail, dict):
        for value in detail.values():
            return _first_message(value)
        return "ورودی نامعتبر است"
    if isinstance(detail, (list, tuple)):
        return _first_message(detail[0]) if detail else "ورودی نامعتبر است"
    return str(detail)


def api_exception_handler(exc, context):
    if isinstance(exc, ValidationError):
        return Response({"detail": _first_message(exc.detail)}, status=422)

    if isinstance(exc, Throttled):
        wait = int(getattr(exc, "wait", 0) or 0)
        msg = f"تعداد درخواست‌ها بیش از حد مجاز است؛ لطفاً {wait} ثانیه دیگر تلاش کنید." if wait else "تعداد درخواست‌ها بیش از حد مجاز است؛ کمی بعد دوباره تلاش کنید."
        return Response({"detail": msg}, status=429)

    response = drf_exception_handler(exc, context)
    if response is None:
        return None  # خطای غیرمنتظره → جنگو ۵۰۰ می‌دهد (لاگ می‌شود)

    # بدنهٔ خطا همیشه دیکشنری با کلید detail باشد
    if not isinstance(response.data, dict) or "detail" not in response.data:
        response.data = {"detail": _first_message(response.data)}
    return response
