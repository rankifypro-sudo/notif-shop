"""اسکیمای تحلیل سئو — دیکشنری آزاد از فیلدهای محصول/مقاله."""
from rest_framework import serializers


class SEOAnalyzeSerializer(serializers.Serializer):
    name = serializers.CharField(required=False, default="", allow_blank=True)
    title = serializers.CharField(required=False, default="", allow_blank=True)
    slug = serializers.CharField(required=False, default="", allow_blank=True)
    description = serializers.CharField(required=False, default="", allow_blank=True)
    full_description = serializers.CharField(required=False, default="", allow_blank=True)
    content = serializers.CharField(required=False, default="", allow_blank=True)
    meta_title = serializers.CharField(required=False, default="", allow_blank=True)
    meta_description = serializers.CharField(required=False, default="", allow_blank=True)
    focus_keyword = serializers.CharField(required=False, default="", allow_blank=True)
    image = serializers.CharField(required=False, default="", allow_blank=True)
    gallery = serializers.ListField(child=serializers.CharField(), required=False, default=list)
    tags = serializers.ListField(child=serializers.CharField(), required=False, default=list)
    canonical_url = serializers.CharField(required=False, default="", allow_blank=True)
    og_title = serializers.CharField(required=False, default="", allow_blank=True)
    og_description = serializers.CharField(required=False, default="", allow_blank=True)
    schema_brand = serializers.CharField(required=False, default="", allow_blank=True)
