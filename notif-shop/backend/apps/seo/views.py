"""API تحلیل سئو — عمومی و بدون ذخیره؛ برای پیش‌نمایش زندهٔ امتیاز هنگام تایپ."""
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from apps.seo.serializers import SEOAnalyzeSerializer
from apps.seo.services import calculate_seo_score


@api_view(["POST"])
@permission_classes([AllowAny])
def analyze(request):
    """امتیاز سئو و خوانایی + پیشنهادهای بهبود را برمی‌گرداند."""
    serializer = SEOAnalyzeSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    return Response(calculate_seo_score(serializer.validated_data))
