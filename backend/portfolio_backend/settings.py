"""
Django settings for portfolio_backend project.
Full-stack Portfolio Architecture for AMIN.EZ (aminez.ir)
"""

from pathlib import Path
import os
from django.core.exceptions import ImproperlyConfigured
from django.core.management.utils import get_random_secret_key
try:
    from dotenv import load_dotenv
    # Load environment variables from .env file
    env_path = Path(__file__).resolve().parent.parent / '.env'
    load_dotenv(env_path)
except ImportError:
    pass

BASE_DIR = Path(__file__).resolve().parent.parent

# Security Settings
DEBUG = os.environ.get('DJANGO_DEBUG', 'False').lower() in ('true', '1', 'yes')

_env_secret = os.environ.get('DJANGO_SECRET_KEY', '').strip()
if not _env_secret or _env_secret.startswith('django-insecure-') or 'change-this' in _env_secret:
    if not DEBUG:
        raise ImproperlyConfigured("DJANGO_SECRET_KEY must be set to a strong secret in production.")
    SECRET_KEY = get_random_secret_key()
else:
    SECRET_KEY = _env_secret

# Allowed Hosts
hosts_env = os.environ.get(
    'DJANGO_ALLOWED_HOSTS',
    'aminez.ir,www.aminez.ir,127.0.0.1,localhost'
)
ALLOWED_HOSTS = [h.strip() for h in hosts_env.split(',') if h.strip()]


# Application definition
INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'whitenoise.runserver_nostatic',
    'django.contrib.staticfiles',

    # Third-party apps
    'corsheaders',
    'rest_framework',

    # Local apps
    'api.apps.ApiConfig',
]

MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',
    'django.middleware.security.SecurityMiddleware',
    'portfolio_backend.middleware.SecurityHeadersMiddleware',
    'whitenoise.middleware.WhiteNoiseMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'portfolio_backend.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [
            BASE_DIR.parent / 'front' / 'dist',
            BASE_DIR.parent / 'front',
        ],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'portfolio_backend.wsgi.application'


# Database
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'db.sqlite3',
    }
}


# Password validation
AUTH_PASSWORD_VALIDATORS = [
    {
        'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator',
    },
]


# Internationalization
LANGUAGE_CODE = 'fa-ir'
TIME_ZONE = 'Asia/Tehran'
USE_I18N = True
USE_TZ = True


# Static files (CSS, JavaScript, Images)
STATIC_URL = '/static/'
STATIC_ROOT = BASE_DIR / 'staticfiles'

STATICFILES_DIRS = [
    d for d in [
        BASE_DIR.parent / 'front' / 'dist',
        BASE_DIR.parent / 'front' / 'public',
        BASE_DIR.parent / 'front' / 'images',
    ] if d.exists()
]

# Whitenoise storage for production static files
STORAGES = {
    "default": {
        "BACKEND": "django.core.files.storage.FileSystemStorage",
    },
    "staticfiles": {
        "BACKEND": "whitenoise.storage.CompressedStaticFilesStorage",
    },
}

# Media files
MEDIA_URL = '/media/'
MEDIA_ROOT = BASE_DIR.parent / 'front' / 'public' / 'media'

DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'

# CORS Settings for aminez.ir and dev
cors_origins_env = os.environ.get(
    'DJANGO_CORS_ALLOWED_ORIGINS',
    'https://aminez.ir,https://www.aminez.ir,http://127.0.0.1:8000,http://localhost:3000'
)
CORS_ALLOWED_ORIGINS = [c.strip() for c in cors_origins_env.split(',') if c.strip()]
CORS_ALLOW_CREDENTIALS = False
CORS_ALLOW_METHODS = ['GET', 'POST', 'OPTIONS']

# CSRF Trusted Origins (Mandatory for Django 4/5 over HTTPS)
csrf_origins_env = os.environ.get(
    'DJANGO_CSRF_TRUSTED_ORIGINS',
    'https://aminez.ir,https://www.aminez.ir,http://127.0.0.1:8000,http://localhost:3000'
)
CSRF_TRUSTED_ORIGINS = [c.strip() for c in csrf_origins_env.split(',') if c.strip()]

ADMIN_URL_PREFIX = os.environ.get('DJANGO_ADMIN_URL', 'admin/').strip('/') or 'admin'

# Baseline Security Headers & Payload Limits (Active in all environments)
X_FRAME_OPTIONS = 'DENY'
SECURE_CONTENT_TYPE_NOSNIFF = True
SECURE_REFERRER_POLICY = 'strict-origin-when-cross-origin'
SECURE_CROSS_ORIGIN_OPENER_POLICY = 'same-origin'
SESSION_COOKIE_HTTPONLY = True
SESSION_COOKIE_SAMESITE = 'Lax'
SESSION_COOKIE_AGE = 28800
CSRF_COOKIE_HTTPONLY = True
CSRF_COOKIE_SAMESITE = 'Lax'
DATA_UPLOAD_MAX_MEMORY_SIZE = 2 * 1024 * 1024  # 2 MB
DATA_UPLOAD_MAX_NUMBER_FIELDS = 100

# SSL & Security Headers
SECURE_PROXY_SSL_HEADER = ('HTTP_X_FORWARDED_PROTO', 'https')
SECURE_SSL_REDIRECT = os.environ.get('SECURE_SSL_REDIRECT', 'False').lower() in ('true', '1', 'yes')

if not DEBUG:
    SESSION_COOKIE_SECURE = True
    CSRF_COOKIE_SECURE = True
    SECURE_HSTS_SECONDS = int(os.environ.get('SECURE_HSTS_SECONDS', 31536000))
    SECURE_HSTS_INCLUDE_SUBDOMAINS = True
    SECURE_HSTS_PRELOAD = True

# Django REST Framework Settings
REST_FRAMEWORK = {
    'DEFAULT_RENDERER_CLASSES': [
        'rest_framework.renderers.JSONRenderer',
    ] if not DEBUG else [
        'rest_framework.renderers.JSONRenderer',
        'rest_framework.renderers.BrowsableAPIRenderer',
    ],
    'DEFAULT_PARSER_CLASSES': [
        'rest_framework.parsers.JSONParser',
    ],
    'DEFAULT_AUTHENTICATION_CLASSES': [],
    'DEFAULT_PERMISSION_CLASSES': [
        'rest_framework.permissions.AllowAny',
    ],
    'DEFAULT_THROTTLE_CLASSES': [
        'rest_framework.throttling.AnonRateThrottle',
        'rest_framework.throttling.ScopedRateThrottle',
    ],
    'DEFAULT_THROTTLE_RATES': {
        'anon': '60/min',
        'contact': '5/min',
    },
    'NUM_PROXIES': int(os.environ.get('DJANGO_NUM_PROXIES', '1')),
}

# Telegram Contact Notifications (loaded from .env; never commit real secrets)
TELEGRAM_BOT_TOKEN = os.environ.get('TELEGRAM_BOT_TOKEN', '').strip()
TELEGRAM_CHAT_ID = os.environ.get('TELEGRAM_CHAT_ID', '').strip()
TELEGRAM_API_BASE_URL = os.environ.get('TELEGRAM_API_BASE_URL', 'https://api.telegram.org').strip().rstrip('/')
TELEGRAM_PROXY_SECRET = os.environ.get('TELEGRAM_PROXY_SECRET', '').strip()
TELEGRAM_TIMEOUT_SECONDS = int(os.environ.get('TELEGRAM_TIMEOUT_SECONDS', 8))

