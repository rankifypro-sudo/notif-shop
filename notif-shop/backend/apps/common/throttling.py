"""تروتیل‌های محدودٔیت نرخ — جلوگیری از brute-force و سوءاستفاده از endpointهای عمومی.

هر کلاس روی یک محدودهٔ مشخص (scope) از THROTTLE_RATES کار می‌کند.
در اجرای تست‌ها (pytest) نرخ‌ها بسیار بزرگ می‌شوند (به settings مراجعه کنید).
"""
from rest_framework.throttling import AnonRateThrottle


class _PostOnlyThrottle(AnonRateThrottle):
    """محدودیت فقط برای POST — متدهای دیگر (مثل GET ادمین) بی‌تأثیرند."""

    def allow_request(self, request, view):
        if request.method != "POST":
            return True
        return super().allow_request(request, view)


class LoginRateThrottle(AnonRateThrottle):
    scope = "auth_login"


class OtpSendRateThrottle(AnonRateThrottle):
    scope = "otp_send"


class OtpVerifyRateThrottle(AnonRateThrottle):
    scope = "otp_verify"


class OrderCreateRateThrottle(_PostOnlyThrottle):
    scope = "order_create"


class DiscountValidateRateThrottle(_PostOnlyThrottle):
    scope = "discount_validate"


class SEOAnalyzeRateThrottle(_PostOnlyThrottle):
    scope = "seo_analyze"


class ReviewsRateThrottle(AnonRateThrottle):
    # هم GET و هم POST محدود است — ۳۰ بر دقیقه برای خواندن/ثبت نظر کافی است
    scope = "reviews"


class LikeRateThrottle(AnonRateThrottle):
    scope = "likes"


class TrackingRateThrottle(_PostOnlyThrottle):
    scope = "tracking"


class BannerStatsRateThrottle(_PostOnlyThrottle):
    scope = "banner_stats"
