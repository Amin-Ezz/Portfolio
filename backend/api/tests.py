import json
import urllib.error
from unittest.mock import MagicMock, patch
from django.core.cache import cache
from django.test import TestCase, override_settings
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient
from api.models import ContactMessage, Project, Skill, ProfileInfo


@override_settings(TELEGRAM_BOT_TOKEN='', TELEGRAM_CHAT_ID='')
class PortfolioApiTests(TestCase):
    def setUp(self):
        cache.clear()
        self.client = APIClient()

        # Seed sample project
        self.project = Project.objects.create(
            slug="test-proj",
            title="پروژه آزمایشی",
            subtitle="زیرعنوان آزمایشی",
            category="وب اپلیکیشن",
            role="توسعه‌دهنده فرانت‌اند",
            hero_image="/images/test.png",
            overview="توضیحات تستی برای راستی‌آزمایی",
            order=1
        )

        # Seed sample skill
        self.skill = Skill.objects.create(
            name="Django & DRF",
            category="backend",
            proficiency=95,
            order=1
        )

        # Seed sample profile
        self.profile = ProfileInfo.objects.create(
            full_name="امین اسماعیل زاده",
            role_title="توسعه‌دهنده خلاق",
            email="amin.esmaeilzadehh@gmail.com"
        )

    def test_health_check(self):
        url = reverse('health-check')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data.get('status'), 'healthy')

    def test_contact_submission_success(self):
        url = reverse('contact-create')
        data = {
            "name": "علی محمدی",
            "email": "ali@example.com",
            "subject": "درخواست توسعه پروژه وب",
            "message": "سلام امین عزیز، قصد داریم یک وب‌اپلیکیشن فروشگاهی با رابط کاربری اختصاصی راه‌اندازی کنیم."
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(response.data.get('success'))
        self.assertEqual(ContactMessage.objects.count(), 1)
        msg = ContactMessage.objects.first()
        self.assertEqual(msg.name, "علی محمدی")
        self.assertFalse(msg.is_read)

    def test_contact_submission_invalid(self):
        url = reverse('contact-create')
        # Missing required fields and message too short
        data = {
            "name": "A",
            "email": "invalid-email",
            "message": "Hi"
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertFalse(response.data.get('success'))
        self.assertIn('errors', response.data)

    def test_contact_submission_phone_without_email(self):
        url = reverse('contact-create')
        data = {
            "name": "سارا کریمی",
            "phone": "09123456789",
            "message": "سلام، برای طراحی یک وب‌سایت شرکتی نیاز به مشاوره دارم."
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        msg = ContactMessage.objects.get()
        self.assertEqual(msg.phone, "09123456789")
        self.assertEqual(msg.email, "")

    def test_contact_submission_persian_phone_normalized(self):
        url = reverse('contact-create')
        data = {
            "name": "رضا احمدی",
            "phone": "۰۹۱۲۳۴۵۶۷۸۹",
            "message": "لطفاً با من برای همکاری پروژه تماس بگیرید."
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        msg = ContactMessage.objects.get()
        self.assertEqual(msg.phone, "09123456789")

    def test_contact_submission_invalid_phone_rejected(self):
        url = reverse('contact-create')
        data = {
            "name": "رضا احمدی",
            "phone": "123",
            "message": "پیام تستی با شماره تماس نامعتبر است."
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertFalse(response.data.get('success'))

    def test_contact_submission_missing_phone_and_email_rejected(self):
        url = reverse('contact-create')
        data = {
            "name": "رضا احمدی",
            "message": "پیام تستی بدون شماره تماس و ایمیل است."
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertFalse(response.data.get('success'))

    def test_project_list(self):
        url = reverse('project-list')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertGreaterEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['slug'], 'test-proj')

    def test_project_detail_found(self):
        url = reverse('project-detail', kwargs={'slug': 'test-proj'})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['title'], 'پروژه آزمایشی')

    def test_project_detail_not_found(self):
        url = reverse('project-detail', kwargs={'slug': 'non-existent'})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_skill_list(self):
        url = reverse('skill-list')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertGreaterEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['name'], 'Django & DRF')

    def test_profile_info(self):
        url = reverse('profile-info')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['full_name'], 'امین اسماعیل زاده')

    def test_profile_info_get_does_not_mutate_db(self):
        ProfileInfo.objects.all().delete()
        url = reverse('profile-info')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(ProfileInfo.objects.count(), 0)

    def test_contact_honeypot_blocks_spam_silently(self):
        url = reverse('contact-create')
        data = {
            "name": "Spam Bot",
            "email": "bot@example.com",
            "message": "Buy cheap links now!",
            "website": "https://spam.example.com"
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(ContactMessage.objects.count(), 0)

    def test_contact_message_max_length_rejected(self):
        url = reverse('contact-create')
        data = {
            "name": "علی رضایی",
            "email": "ali@example.com",
            "message": "x" * 4001
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertFalse(response.data.get('success'))

    def test_contact_rate_limiting(self):
        url = reverse('contact-create')
        payload = {
            "name": "کاربر تست",
            "email": "user@example.com",
            "message": "سلام وقت بخیر، پیام آزمایشی است."
        }
        for _ in range(5):
            res = self.client.post(url, payload, format='json')
            self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        throttled = self.client.post(url, payload, format='json')
        self.assertEqual(throttled.status_code, status.HTTP_429_TOO_MANY_REQUESTS)

    def test_asset_path_traversal_and_dotfile_blocked(self):
        for bad_path in ['/images/../../backend/.env', '/images/.hidden', '/assets/../db.sqlite3']:
            res = self.client.get(bad_path)
            self.assertEqual(res.status_code, 404)

    @override_settings(
        TELEGRAM_BOT_TOKEN='123:ABC',
        TELEGRAM_CHAT_ID='622578383',
        TELEGRAM_API_BASE_URL='https://tg-proxy.example.workers.dev',
        TELEGRAM_PROXY_SECRET='sec123',
    )
    @patch('api.telegram.urllib.request.urlopen')
    def test_contact_submission_sends_telegram_notification(self, mock_urlopen):
        mock_resp = MagicMock()
        mock_resp.status = 200
        mock_urlopen.return_value.__enter__.return_value = mock_resp

        url = reverse('contact-create')
        data = {
            "name": "سارا <تست>",
            "phone": "09123456789",
            "subject": "طراحی سایت",
            "message": "سلام، یک پروژه فروشگاهی دارم."
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(mock_urlopen.call_count, 1)

        req = mock_urlopen.call_args.args[0]
        self.assertEqual(req.full_url, 'https://tg-proxy.example.workers.dev/bot123:ABC/sendMessage')
        self.assertEqual(req.get_header('X-proxy-secret'), 'sec123')

        payload = json.loads(req.data.decode('utf-8'))
        self.assertEqual(payload['chat_id'], '622578383')
        self.assertEqual(payload['parse_mode'], 'HTML')
        self.assertIn('سارا &lt;تست&gt;', payload['text'])
        self.assertIn('09123456789', payload['text'])
        self.assertIn('طراحی سایت', payload['text'])

    @override_settings(
        TELEGRAM_BOT_TOKEN='123:ABC',
        TELEGRAM_CHAT_ID='622578383',
        TELEGRAM_API_BASE_URL='https://tg-proxy.example.workers.dev',
    )
    @patch('api.telegram.urllib.request.urlopen', side_effect=urllib.error.URLError('timeout'))
    def test_contact_submission_succeeds_when_telegram_fails(self, mock_urlopen):
        url = reverse('contact-create')
        data = {
            "name": "امیر حسینی",
            "phone": "09123456789",
            "message": "پیام آزمایشی هنگام قطعی موقت تلگرام."
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(ContactMessage.objects.count(), 1)
        self.assertEqual(mock_urlopen.call_count, 1)

    @override_settings(
        TELEGRAM_BOT_TOKEN='123:ABC',
        TELEGRAM_CHAT_ID='622578383',
    )
    @patch('api.telegram.urllib.request.urlopen')
    def test_contact_honeypot_skips_telegram_notification(self, mock_urlopen):
        url = reverse('contact-create')
        data = {
            "name": "Spam Bot",
            "phone": "09123456789",
            "message": "Buy cheap links now!",
            "website": "https://spam.example.com"
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(ContactMessage.objects.count(), 0)
        self.assertEqual(mock_urlopen.call_count, 0)

    def test_security_headers_present_on_home_and_health(self):
        for endpoint in ['/', reverse('health-check')]:
            res = self.client.get(endpoint)
            self.assertEqual(res.status_code, status.HTTP_200_OK)
            self.assertIn("script-src 'self'", res.headers.get('Content-Security-Policy', ''))
            self.assertIn('camera=()', res.headers.get('Permissions-Policy', ''))
            self.assertEqual(res.headers.get('X-Content-Type-Options'), 'nosniff')
            self.assertEqual(res.headers.get('X-Frame-Options'), 'DENY')

    def test_contact_rate_limit_cannot_be_bypassed_with_spoofed_xff(self):
        url = reverse('contact-create')
        payload = {
            "name": "کاربر تست",
            "email": "user@example.com",
            "message": "پیام آزمایشی برای بررسی محدودیت نرخ درخواست."
        }
        for idx in range(5):
            res = self.client.post(
                url,
                payload,
                format='json',
                HTTP_X_FORWARDED_FOR=f"10.0.0.{idx + 1}, 127.0.0.1"
            )
            self.assertEqual(res.status_code, status.HTTP_201_CREATED)

        throttled = self.client.post(
            url,
            payload,
            format='json',
            HTTP_X_FORWARDED_FOR="198.51.100.99, 127.0.0.1"
        )
        self.assertEqual(throttled.status_code, status.HTTP_429_TOO_MANY_REQUESTS)

    def test_contact_response_does_not_leak_internal_id(self):
        url = reverse('contact-create')
        payload = {
            "name": "مریم حسینی",
            "phone": "09123456789",
            "message": "سلام، مایل به همکاری در یک پروژه وب هستم."
        }
        res = self.client.post(url, payload, format='json')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertTrue(res.data.get('success'))
        self.assertNotIn('data', res.data)

    @override_settings(
        TELEGRAM_BOT_TOKEN='123:ABC',
        TELEGRAM_CHAT_ID='622578383',
        TELEGRAM_API_BASE_URL='http://insecure.example.com',
    )
    @patch('api.telegram.urllib.request.urlopen')
    def test_telegram_notification_refuses_non_https_url(self, mock_urlopen):
        url = reverse('contact-create')
        payload = {
            "name": "علی رضایی",
            "phone": "09123456789",
            "message": "تست عدم ارسال توکن روی پروتکل ناامن HTTP."
        }
        res = self.client.post(url, payload, format='json')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(mock_urlopen.call_count, 0)
