"""API تحلیل سئو — عمومی و بدون ذخیره؛ برای پیش‌نمایش زندهٔ امتیاز هنگام تایپ."""
from rest_framework.decorators import api_view, permission_classes, throttle_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from apps.common.permissions import IsAdminRole
from apps.seo import technical
from apps.seo.serializers import SEOAnalyzeSerializer
from apps.seo.services import calculate_seo_score
from apps.common.throttling import SEOAnalyzeRateThrottle


@api_view(["POST"])
@permission_classes([AllowAny])
@throttle_classes([SEOAnalyzeRateThrottle])
def analyze(request):
    """امتیاز سئو و خوانایی + پیشنهادهای بهبود را برمی‌گرداند."""
    serializer = SEOAnalyzeSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    return Response(calculate_seo_score(serializer.validated_data))


@api_view(["GET", "PUT"])
@permission_classes([IsAdminRole])
def technical_seo(request):
    """تنظیمات سئوی تکنیکال — فقط ادمین؛ PUT اعتبارسنجی کامل دارد."""
    if request.method == "GET":
        return Response(technical.get_technical_seo())
    return Response(technical.save_technical_seo(request.data))


@api_view(["GET"])
@permission_classes([AllowAny])
def public_technical_seo(request):
    """نمای عمومی سئو — اسکیماهای فعال، robots.txt و llms.txt و مسیرهای اضافهٔ sitemap."""
    return Response(technical.get_public_technical_seo())


@api_view(["GET"])
@permission_classes([AllowAny])
def sitemap_data_view(request):
    """مسیرهای داینامیک نقشهٔ سایت (محصولات/مقالات/دسته‌ها) — فقط کلیدهای عمومی."""
    return Response(technical.sitemap_data())
