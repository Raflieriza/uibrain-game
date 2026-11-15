import json

from django.http import QueryDict


def inertia_data(request):
    """Read an Inertia POST body, whether it arrived as JSON or form data."""
    content_type = request.content_type or ''
    if not content_type.startswith('application/json'):
        return request.POST

    try:
        payload = json.loads(request.body.decode() or '{}')
    except json.JSONDecodeError:
        payload = {}
    if not isinstance(payload, dict):
        payload = {}

    data = QueryDict(mutable=True)
    for key, value in payload.items():
        if value is None:
            continue
        if isinstance(value, bool):
            data[key] = 'true' if value else 'false'
        else:
            data[key] = str(value)
    return data
