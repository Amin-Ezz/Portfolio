import html
import json
import logging
import urllib.error
import urllib.parse
import urllib.request
from django.conf import settings
from django.utils import timezone

logger = logging.getLogger(__name__)


def _format_contact_message(contact_message):
    """Build an escaped Persian HTML message for Telegram Bot sendMessage."""
    lines = ["📩 <b>پیام جدید از فرم تماس سایت</b>", ""]
    lines.append(f"👤 <b>نام:</b> {html.escape(contact_message.name)}")

    if contact_message.phone:
        lines.append(f"📞 <b>شماره تماس:</b> <code>{html.escape(contact_message.phone)}</code>")
    if contact_message.email:
        lines.append(f"✉️ <b>ایمیل:</b> {html.escape(contact_message.email)}")
    if contact_message.subject:
        lines.append(f"📌 <b>موضوع:</b> {html.escape(contact_message.subject)}")

    lines.append("")
    lines.append(f"💬 <b>پیام:</b>\n{html.escape(contact_message.message)}")

    if contact_message.created_at:
        local_dt = timezone.localtime(contact_message.created_at).strftime('%Y-%m-%d %H:%M')
        lines.append("")
        lines.append(f"🕒 <i>{local_dt}</i>")

    return "\n".join(lines)


def send_contact_notification(contact_message):
    """Send a saved ContactMessage notification to Telegram; returns True on success."""
    token = getattr(settings, 'TELEGRAM_BOT_TOKEN', '')
    chat_id = getattr(settings, 'TELEGRAM_CHAT_ID', '')
    if not token or not chat_id:
        return False

    base_url = getattr(settings, 'TELEGRAM_API_BASE_URL', 'https://api.telegram.org').strip().rstrip('/')
    parsed = urllib.parse.urlparse(base_url)
    if parsed.scheme != 'https' or not parsed.netloc:
        logger.error("Refusing Telegram notification: TELEGRAM_API_BASE_URL must be a valid HTTPS URL.")
        return False

    url = f"{base_url}/bot{token}/sendMessage"
    payload = {
        "chat_id": chat_id,
        "text": _format_contact_message(contact_message),
        "parse_mode": "HTML",
        "disable_web_page_preview": True,
    }
    headers = {"Content-Type": "application/json; charset=utf-8"}
    proxy_secret = getattr(settings, 'TELEGRAM_PROXY_SECRET', '')
    if proxy_secret:
        headers["X-Proxy-Secret"] = proxy_secret

    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode('utf-8'),
        headers=headers,
        method='POST',
    )
    timeout = getattr(settings, 'TELEGRAM_TIMEOUT_SECONDS', 8)

    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return 200 <= resp.status < 300
    except (urllib.error.URLError, TimeoutError, OSError, ValueError) as exc:
        logger.warning("Failed to send Telegram contact notification: %s", exc)
        return False
