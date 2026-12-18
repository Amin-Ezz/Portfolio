import re
from rest_framework import serializers
from .models import ContactMessage, Project, Skill, ProfileInfo


_CONTROL_CHARS_RE = re.compile(r'[\x00-\x08\x0b\x0c\x0e-\x1f\x7f\u202a-\u202e\u2066-\u2069]')
_PERSIAN_ARABIC_DIGITS = str.maketrans('۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩', '01234567890123456789')


class ContactMessageSerializer(serializers.ModelSerializer):
    # Hidden honeypot field (never persisted; catches automated spam bots)
    website = serializers.CharField(required=False, allow_blank=True, write_only=True, max_length=255)
    phone = serializers.CharField(required=False, allow_blank=True, max_length=30)
    email = serializers.EmailField(required=False, allow_blank=True, max_length=254)
    subject = serializers.CharField(required=False, allow_blank=True, max_length=200)

    class Meta:
        model = ContactMessage
        fields = ['id', 'name', 'phone', 'email', 'subject', 'message', 'website', 'created_at']
        read_only_fields = ['id', 'created_at']

    def validate_name(self, value):
        cleaned = _CONTROL_CHARS_RE.sub('', value or '').strip()
        if len(cleaned) < 2:
            raise serializers.ValidationError("لطفاً نام معتبری وارد کنید (حداقل ۲ نویسه).")
        if len(cleaned) > 120:
            raise serializers.ValidationError("نام و نام‌خانوادگی نمی‌تواند بیشتر از ۱۲۰ نویسه باشد.")
        return cleaned

    def validate_phone(self, value):
        cleaned = _CONTROL_CHARS_RE.sub('', value or '').translate(_PERSIAN_ARABIC_DIGITS).strip()
        if not cleaned:
            return ""
        if not re.fullmatch(r'[\d+\-\s()]{7,30}', cleaned):
            raise serializers.ValidationError("لطفاً شماره تماس معتبری وارد کنید.")
        digits_only = re.sub(r'\D', '', cleaned)
        if not (7 <= len(digits_only) <= 15):
            raise serializers.ValidationError("لطفاً شماره تماس معتبری وارد کنید.")
        return cleaned

    def validate_email(self, value):
        cleaned = (value or '').strip()
        if not cleaned:
            return ""
        return cleaned

    def validate_subject(self, value):
        cleaned = _CONTROL_CHARS_RE.sub('', value or '').strip()
        if len(cleaned) > 200:
            raise serializers.ValidationError("موضوع پیام نمی‌تواند بیشتر از ۲۰۰ نویسه باشد.")
        return cleaned

    def validate_message(self, value):
        cleaned = _CONTROL_CHARS_RE.sub('', value or '').strip()
        if len(cleaned) < 5:
            raise serializers.ValidationError("متن پیام باید حداقل شامل ۵ نویسه باشد.")
        if len(cleaned) > 4000:
            raise serializers.ValidationError("متن پیام نمی‌تواند بیشتر از ۴۰۰۰ نویسه باشد.")
        return cleaned

    def validate(self, attrs):
        if not attrs.get('phone') and not attrs.get('email'):
            raise serializers.ValidationError({'phone': 'لطفاً شماره تماس یا ایمیل خود را وارد کنید.'})
        return attrs

    def create(self, validated_data):
        validated_data.pop('website', None)
        return super().create(validated_data)


class ProjectSerializer(serializers.ModelSerializer):
    class Meta:
        model = Project
        fields = [
            'id', 'slug', 'title', 'subtitle', 'tagline', 'category', 'year', 'role',
            'technologies', 'live_url', 'github_url', 'hero_image', 'detail_images',
            'accent_color', 'overview', 'problem', 'solution', 'process', 'metrics',
            'next_slug', 'next_title', 'prev_slug', 'prev_title', 'order'
        ]


class SkillSerializer(serializers.ModelSerializer):
    category_display = serializers.CharField(source='get_category_display', read_only=True)

    class Meta:
        model = Skill
        fields = ['id', 'name', 'category', 'category_display', 'proficiency', 'order']


class ProfileInfoSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProfileInfo
        fields = [
            'id', 'full_name', 'role_title', 'bio', 'email', 'phone',
            'location', 'telegram_url', 'github_url', 'linkedin_url', 'resume_url'
        ]
