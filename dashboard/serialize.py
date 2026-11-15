from django.db.models import Count, Q

from .models import CardImage, Theme, level_readiness

ACTIVE_COMPLETE = Q(cards__is_active=True) & ~Q(cards__pixel_image='') & ~Q(cards__real_image='')


def annotated_themes():
    return Theme.objects.annotate(
        card_count=Count('cards', distinct=True),
        active_complete_count=Count('cards', filter=ACTIVE_COMPLETE, distinct=True),
    )


def theme_payload(theme):
    active_complete = getattr(theme, 'active_complete_count', None)
    if active_complete is None:
        active_complete = theme.cards.filter(is_active=True).exclude(pixel_image='').exclude(real_image='').count()
    card_count = getattr(theme, 'card_count', None)
    if card_count is None:
        card_count = theme.cards.count()
    return {
        'id': theme.id,
        'name': theme.name,
        'slug': theme.slug,
        'description': theme.description,
        'status': theme.status,
        'status_label': theme.get_status_display(),
        'card_count': card_count,
        'active_complete_count': active_complete,
        'levels': level_readiness(active_complete),
        'created_at': theme.created_at.isoformat(),
        'updated_at': theme.updated_at.isoformat(),
    }


def theme_option(theme):
    return {
        'id': theme.id,
        'name': theme.name,
        'slug': theme.slug,
        'status': theme.status,
        'status_label': theme.get_status_display(),
    }


def card_payload(card):
    return {
        'id': card.id,
        'name': card.name,
        'description': card.description,
        'is_active': card.is_active,
        'is_complete': card.is_complete,
        'status_label': 'Aktif' if card.is_active else 'Nonaktif',
        'completeness_label': 'Lengkap' if card.is_complete else 'Belum lengkap',
        'pixel_image_url': card.pixel_image.url if card.pixel_image else '',
        'real_image_url': card.real_image.url if card.real_image else '',
        'theme': theme_option(card.theme),
        'created_at': card.created_at.isoformat(),
        'updated_at': card.updated_at.isoformat(),
    }


def status_options():
    return [
        {'value': value, 'label': label}
        for value, label in Theme.Status.choices
    ]


def card_status_options():
    return [
        {'value': '', 'label': 'Semua status'},
        {'value': 'active', 'label': 'Aktif'},
        {'value': 'inactive', 'label': 'Nonaktif'},
        {'value': 'incomplete', 'label': 'Belum lengkap'},
    ]


def filtered_cards(params):
    cards = CardImage.objects.select_related('theme')
    query = (params.get('q') or '').strip()
    theme = (params.get('theme') or '').strip()
    status = (params.get('status') or '').strip()
    if query:
        cards = cards.filter(name__icontains=query)
    if theme:
        cards = cards.filter(theme__slug=theme)
    if status == 'active':
        cards = cards.filter(is_active=True)
    elif status == 'inactive':
        cards = cards.filter(is_active=False)
    elif status == 'incomplete':
        cards = cards.filter(Q(pixel_image='') | Q(real_image=''))
    return cards
