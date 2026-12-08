"""Root URL configuration for UIBrain."""
from django.conf import settings
from django.contrib import admin
from django.http import JsonResponse
from django.urls import include, path, re_path
from django.views.static import serve


def health_check(_request):
    """Health check endpoint for web server status monitoring."""
    return JsonResponse({"status": "ok", "app": "UIBrain"})


urlpatterns = [
    path("health", health_check, name="health_no_slash"),
    path("health/", health_check, name="health_slash"),
    path("admin/", admin.site.urls),
    re_path(
        r"^images/(?P<path>.*)$",
        serve,
        {"document_root": settings.BASE_DIR / "frontend" / "public" / "images"},
    ),
    re_path(
        r"^fonts/(?P<path>.*)$",
        serve,
        {"document_root": settings.BASE_DIR / "frontend" / "public" / "fonts"},
    ),
    path("", include("apps.game.urls")),
]
