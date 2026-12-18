from django.conf import settings


class SecurityHeadersMiddleware:
    """Attach hardened security headers (CSP, Permissions-Policy, CORP) to responses."""

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        response = self.get_response(request)

        response['Permissions-Policy'] = 'camera=(), microphone=(), geolocation=(), payment=(), usb=()'
        response['Cross-Origin-Resource-Policy'] = 'same-origin'

        admin_prefix = f"/{getattr(settings, 'ADMIN_URL_PREFIX', 'admin').strip('/')}"
        is_admin = request.path.startswith(admin_prefix)
        is_debug_browsable_api = settings.DEBUG and request.path.startswith('/api/')

        if not is_admin and not is_debug_browsable_api:
            csp_directives = [
                "default-src 'self'",
                "script-src 'self'",
                "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
                "font-src 'self' https://fonts.gstatic.com data:",
                "img-src 'self' data: blob:",
                "media-src 'self'",
                "connect-src 'self'",
                "object-src 'none'",
                "base-uri 'self'",
                "form-action 'self'",
                "frame-ancestors 'none'",
            ]
            if not settings.DEBUG:
                csp_directives.append("upgrade-insecure-requests")
            response['Content-Security-Policy'] = '; '.join(csp_directives)

        return response
