from inertia import share

from .access import permission_map


class InertiaAuthMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        user = getattr(request, 'user', None)
        username = user.get_username() if user and user.is_authenticated else ''
        share(
            request,
            auth={
                'user': {'username': username} if username else None,
                'permissions': permission_map(user) if user is not None else permission_map(Anonymous()),
            },
        )
        return self.get_response(request)


class Anonymous:
    is_authenticated = False

    def has_perm(self, _permission):
        return False
