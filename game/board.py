import random
import secrets

from django.db.models import Count, Q

from dashboard.models import Theme

SESSION_BOARD = 'uibrain_play_board'

LEVELS = (
    {
        'name': 'Easy',
        'pairs': 4,
        'cards': 8,
        'columns': 4,
        'rows': 2,
        'grid': '4 × 2',
    },
    {
        'name': 'Medium',
        'pairs': 8,
        'cards': 16,
        'columns': 4,
        'rows': 4,
        'grid': '4 × 4',
    },
    {
        'name': 'Hard',
        'pairs': 12,
        'cards': 24,
        'columns': 6,
        'rows': 4,
        'grid': '6 × 4',
    },
)

NOTICES = {
    'invalid': 'Pilihan tingkat atau tema tidak valid.',
    'unavailable': 'Tema ini belum bisa dimainkan pada tingkat yang dipilih.',
}


class PlayError(Exception):
    def __init__(self, code):
        self.code = code
        super().__init__(code)


def level_spec(name):
    for spec in LEVELS:
        if spec['name'] == name:
            return spec
    return None


def notice_text(code):
    return NOTICES.get(code, '')


def theme_choices(level_name):
    spec = level_spec(level_name)
    if spec is None:
        raise PlayError('invalid')
    required = spec['pairs']
    themes = (
        Theme.objects.exclude(status=Theme.Status.DRAFT)
        .annotate(
            playable_count=Count(
                'cards',
                filter=(
                    Q(cards__is_active=True)
                    & ~Q(cards__pixel_image='')
                    & ~Q(cards__real_image='')
                ),
            ),
        )
        .order_by('name')
    )
    payload = []
    for theme in themes:
        available = theme.playable_count
        if theme.status == Theme.Status.COMING_SOON:
            selectable = False
            reason = 'Segera hadir'
        elif available < required:
            selectable = False
            reason = f'{available} dari {required} pasangan tersedia'
        else:
            selectable = True
            reason = f'{available} pasangan siap'
        payload.append({
            'name': theme.name,
            'slug': theme.slug,
            'description': theme.description,
            'status': theme.status,
            'playable_count': available,
            'required': required,
            'selectable': selectable,
            'reason': reason,
        })
    return payload


def _visible_theme(slug):
    try:
        theme = Theme.objects.get(slug=slug)
    except Theme.DoesNotExist:
        return None
    if theme.status == Theme.Status.DRAFT:
        return None
    return theme


def build_board(theme, level_name):
    spec = level_spec(level_name)
    if spec is None or theme is None or theme.status != Theme.Status.ACTIVE:
        raise PlayError('unavailable' if theme is not None else 'invalid')
    chosen = list(theme.cards.playable().order_by('id'))
    if len(chosen) < spec['pairs']:
        raise PlayError('unavailable')
    picked = random.sample(chosen, spec['pairs'])
    slots = []
    for card in picked:
        identity = {
            'pair_id': card.id,
            'name': card.name,
            'description': card.description,
            'pixel_url': card.pixel_image.url,
            'real_url': card.real_image.url,
        }
        slots.append(dict(identity))
        slots.append(dict(identity))
    random.shuffle(slots)
    for index, slot in enumerate(slots):
        slot['position_id'] = f'{index}-{secrets.token_hex(4)}'
    return {
        'session_id': secrets.token_hex(8),
        'level': spec['name'],
        'columns': spec['columns'],
        'rows': spec['rows'],
        'pairs': spec['pairs'],
        'theme': {
            'name': theme.name,
            'slug': theme.slug,
            'description': theme.description,
        },
        'cards': slots,
    }


def _same_session(current, theme, level_name, spec):
    if not isinstance(current, dict):
        return False
    theme_info = current.get('theme')
    cards = current.get('cards')
    return (
        current.get('level') == level_name
        and isinstance(theme_info, dict)
        and theme_info.get('slug') == theme.slug
        and isinstance(cards, list)
        and len(cards) == spec['pairs'] * 2
    )


def load_board(request, slug, level_name):
    spec = level_spec(level_name)
    theme = _visible_theme(slug)
    if spec is None or theme is None:
        raise PlayError('invalid')
    current = request.session.get(SESSION_BOARD)
    if _same_session(current, theme, level_name, spec):
        return current
    board = build_board(theme, level_name)
    request.session[SESSION_BOARD] = board
    request.session.modified = True
    return board


def replace_board(request, slug, level_name):
    spec = level_spec(level_name)
    theme = _visible_theme(slug)
    if spec is None or theme is None:
        raise PlayError('invalid')
    board = build_board(theme, level_name)
    request.session[SESSION_BOARD] = board
    request.session.modified = True
    return board
