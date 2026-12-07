"""
Django 6.1 settings for UIBrain • Memory Match Adventure.
Architecture: Django + Inertia.js + React 19 + Tailwind CSS + Framer Motion (Offline-First EXPO Edition).
"""
import os
import socket
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent

SECRET_KEY = os.environ.get(
    "SECRET_KEY",
    "django-insecure-uibrain-2026-kampus-uib-memory-match-secret-key",
)

DEBUG = os.environ.get("DEBUG", "True").lower() in ("true", "1", "yes")

_raw_hosts = os.environ.get("ALLOWED_HOSTS", "*" if DEBUG else "127.0.0.1,localhost")
ALLOWED_HOSTS = [host.strip() for host in _raw_hosts.split(",") if host.strip()]

INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    # Third-party apps
    "django_vite",
    "inertia",
    # Local apps
    "apps.game",
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
    # Inertia middleware
    "inertia.middleware.InertiaMiddleware",
]

ROOT_URLCONF = "config.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [BASE_DIR / "templates"],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

WSGI_APPLICATION = "config.wsgi.application"
ASGI_APPLICATION = "config.asgi.application"

DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.sqlite3",
        "NAME": BASE_DIR / "db.sqlite3",
    }
}

AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator"},
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]

LANGUAGE_CODE = "id-id"
TIME_ZONE = "Asia/Jakarta"
USE_I18N = True
USE_TZ = True

# Static files (CSS, JavaScript, Images)
STATIC_URL = "/static/"
STATIC_ROOT = BASE_DIR / "staticfiles"

VITE_DIST_DIR = BASE_DIR / "static" / "dist"
VITE_DIST_DIR.mkdir(parents=True, exist_ok=True)

STATICFILES_DIRS = [
    VITE_DIST_DIR,
    BASE_DIR / "frontend" / "public",
]


def _detect_vite_dev_mode() -> bool:
    """
    Use Vite HMR server when explicitly requested via DJANGO_VITE_DEV_MODE
    or when the Vite dev server is actively listening on 127.0.0.1:5173
    and no compiled manifest exists yet.
    """
    env_flag = os.environ.get("DJANGO_VITE_DEV_MODE")
    if env_flag is not None:
        return env_flag.lower() in ("true", "1", "yes")

    manifest_file = VITE_DIST_DIR / "manifest.json"
    if not manifest_file.exists():
        return True

    try:
        with socket.create_connection(("127.0.0.1", 5173), timeout=0.15):
            return True
    except OSError:
        return False


# Django-Vite 3.2+ configuration
DJANGO_VITE = {
    "default": {
        "dev_mode": _detect_vite_dev_mode(),
        "dev_server_protocol": "http",
        "dev_server_host": os.environ.get("DJANGO_VITE_DEV_SERVER_HOST", "127.0.0.1"),
        "dev_server_port": int(os.environ.get("DJANGO_VITE_DEV_SERVER_PORT", "5173")),
        "manifest_path": VITE_DIST_DIR / "manifest.json",
    }
}

# Inertia configuration
INERTIA_LAYOUT = "base.html"
INERTIA_VERSION = "1.0.0"

# Ensure CSRF cookie is accessible to Inertia XSRF header
CSRF_COOKIE_HTTPONLY = False

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"
