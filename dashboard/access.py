from urllib.parse import quote

from django.contrib.auth.models import Group, Permission
from django.contrib.contenttypes.models import ContentType
from django.shortcuts import redirect
from django.urls import reverse

from inertia import render

CREATIVE_GROUP = 'Creative'


def ensure_creative_group():
    group, _created = Group.objects.get_or_create(name=CREATIVE_GROUP)
    content_types = ContentType.objects.filter(
        app_label='dashboard',
        model__in=['theme', 'cardimage'],
    )
    permissions = Permission.objects.filter(content_type__in=content_types)
    group.permissions.set(permissions)
    return group


def permission_map(user):
    names = (
        'view_theme',
        'add_theme',
        'change_theme',
        'delete_theme',
        'view_cardimage',
        'add_cardimage',
        'change_cardimage',
        'delete_cardimage',
    )
    if not user.is_authenticated:
        return {name: False for name in names}
    return {name: user.has_perm(f'dashboard.{name}') for name in names}


def forbidden(request):
    return render(
        request,
        'Dashboard/Forbidden',
        props={
            'message': (
                'Anda tidak memiliki izin untuk membuka halaman ini atau mengubah data.'
            ),
        },
    )


def requires(permission):
    def decorator(view):
        def wrapper(request, *args, **kwargs):
            if not request.user.is_authenticated:
                return redirect(f"{reverse('dashboard-login')}?next={quote(request.get_full_path())}")
            if not request.user.has_perm(permission):
                return forbidden(request)
            return view(request, *args, **kwargs)

        wrapper.__name__ = view.__name__
        wrapper.__doc__ = view.__doc__
        return wrapper

    return decorator


def requires_any(*permissions):
    def decorator(view):
        def wrapper(request, *args, **kwargs):
            if not request.user.is_authenticated:
                return redirect(f"{reverse('dashboard-login')}?next={quote(request.get_full_path())}")
            if not any(request.user.has_perm(permission) for permission in permissions):
                return forbidden(request)
            return view(request, *args, **kwargs)

        wrapper.__name__ = view.__name__
        wrapper.__doc__ = view.__doc__
        return wrapper

    return decorator


def safe_next(value, fallback):
    if isinstance(value, str) and value.startswith('/dashboard/') and '..' not in value:
        return value
    return fallback
