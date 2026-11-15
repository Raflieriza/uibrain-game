from django.contrib import messages
from django.contrib.auth import authenticate, login, logout
from django.core.paginator import Paginator
from django.db import IntegrityError
from django.db.models import ProtectedError, Q
from django.shortcuts import get_object_or_404, redirect
from django.urls import reverse
from django.views.decorators.http import require_POST

from inertia import render

from .access import forbidden, requires, requires_any, safe_next
from .forms import CardImageForm, ThemeForm, form_errors
from .http import inertia_data
from .images import MAX_IMAGE_MB
from .models import CardImage, Theme
from .serialize import (
    annotated_themes,
    card_payload,
    card_status_options,
    filtered_cards,
    status_options,
    theme_option,
    theme_payload,
)

PAGE_SIZE = 12


def login_view(request):
    if request.user.is_authenticated:
        return redirect('dashboard-home')

    next_url = safe_next(
        inertia_data(request).get('next') or request.GET.get('next'),
        '/dashboard/',
    )
    errors = {}
    values = {'username': ''}
    if request.method == 'POST':
        submitted = inertia_data(request)
        username = submitted.get('username', '').strip()
        password = submitted.get('password', '')
        values['username'] = username
        user = authenticate(request, username=username, password=password)
        if user is None:
            errors['form'] = 'Nama pengguna atau kata sandi salah.'
        elif not user.is_active:
            errors['form'] = 'Akun ini tidak aktif.'
        else:
            login(request, user)
            return redirect(next_url)

    return render(
        request,
        'Dashboard/Login',
        props={
            'errors': errors,
            'values': values,
            'next': next_url,
        },
    )


@require_POST
def logout_view(request):
    logout(request)
    return redirect('dashboard-login')


@requires_any('dashboard.view_theme', 'dashboard.view_cardimage')
def home(request):
    themes = annotated_themes()
    cards = CardImage.objects.all()
    recent = CardImage.objects.select_related('theme').order_by('-created_at')[:6]
    return render(
        request,
        'Dashboard/Home',
        props={
            'summary': {
                'theme_count': themes.count(),
                'card_count': cards.count(),
                'active_card_count': cards.filter(is_active=True).count(),
                'incomplete_card_count': cards.filter(
                    Q(pixel_image='') | Q(real_image='')
                ).count(),
            },
            'themes': [theme_payload(theme) for theme in themes],
            'recent_cards': [card_payload(card) for card in recent],
        },
    )


@requires('dashboard.view_theme')
def theme_list(request):
    query = request.GET.get('q', '').strip()
    status = request.GET.get('status', '').strip()
    themes = annotated_themes()
    if query:
        themes = themes.filter(name__icontains=query)
    if status in Theme.Status.values:
        themes = themes.filter(status=status)
    return render(
        request,
        'Dashboard/Themes/Index',
        props={
            'themes': [theme_payload(theme) for theme in themes],
            'filters': {'q': query, 'status': status},
            'status_options': status_options(),
        },
    )


@requires('dashboard.add_theme')
def theme_create(request):
    submitted = inertia_data(request) if request.method == 'POST' else None
    form = ThemeForm(submitted)
    if request.method == 'POST' and form.is_valid():
        try:
            theme = form.save()
        except IntegrityError:
            form.add_error('name', 'Nama tema ini sudah dipakai.')
        else:
            messages.success(request, f'Tema “{theme.name}” dibuat.')
            return redirect('theme-detail', slug=theme.slug)
    return render(
        request,
        'Dashboard/Themes/Form',
        props=_theme_form_props('create', form, None),
    )


@requires('dashboard.change_theme')
def theme_edit(request, slug):
    theme = get_object_or_404(annotated_themes(), slug=slug)
    submitted = inertia_data(request) if request.method == 'POST' else None
    form = ThemeForm(submitted, instance=theme)
    if request.method == 'POST' and form.is_valid():
        try:
            theme = form.save()
        except IntegrityError:
            form.add_error('name', 'Nama tema ini sudah dipakai.')
        else:
            messages.success(request, f'Tema “{theme.name}” diperbarui.')
            return redirect('theme-detail', slug=theme.slug)
    return render(
        request,
        'Dashboard/Themes/Form',
        props=_theme_form_props('edit', form, theme),
    )


@requires('dashboard.view_theme')
def theme_detail(request, slug):
    theme = get_object_or_404(annotated_themes(), slug=slug)
    cards = theme.cards.select_related('theme')
    return render(
        request,
        'Dashboard/Themes/Show',
        props={
            'theme': theme_payload(theme),
            'cards': [card_payload(card) for card in cards],
        },
    )


@require_POST
@requires('dashboard.delete_theme')
def theme_delete(request, slug):
    theme = get_object_or_404(Theme, slug=slug)
    card_count = theme.cards.count()
    if card_count:
        messages.error(
            request,
            (
                f'Tema “{theme.name}” masih memiliki {card_count} kartu, '
                'jadi tidak bisa dihapus. Hapus atau pindahkan kartunya terlebih dahulu.'
            ),
        )
        return redirect('theme-detail', slug=theme.slug)
    try:
        name = theme.name
        theme.delete()
    except ProtectedError:
        messages.error(
            request,
            f'Tema “{theme.name}” masih memiliki kartu, jadi tidak bisa dihapus.',
        )
        return redirect('theme-detail', slug=theme.slug)
    messages.success(request, f'Tema “{name}” dihapus.')
    return redirect('theme-list')


@requires('dashboard.view_cardimage')
def card_list(request):
    cards = filtered_cards(request.GET)
    paginator = Paginator(cards, PAGE_SIZE)
    page = paginator.get_page(request.GET.get('page') or 1)
    return render(
        request,
        'Dashboard/Cards/Index',
        props={
            'cards': [card_payload(card) for card in page.object_list],
            'themes': [theme_option(theme) for theme in Theme.objects.all()],
            'filters': {
                'q': request.GET.get('q', '').strip(),
                'theme': request.GET.get('theme', '').strip(),
                'status': request.GET.get('status', '').strip(),
            },
            'status_options': card_status_options(),
            'pagination': {
                'page': page.number,
                'pages': paginator.num_pages,
                'total': paginator.count,
                'has_previous': page.has_previous(),
                'has_next': page.has_next(),
                'previous_page': page.previous_page_number() if page.has_previous() else None,
                'next_page': page.next_page_number() if page.has_next() else None,
            },
        },
    )


@requires('dashboard.add_cardimage')
def card_create(request):
    selected = _selected_theme_id(request)
    initial = {'theme': selected} if selected else None
    submitted = inertia_data(request) if request.method == 'POST' else None
    form = CardImageForm(submitted, request.FILES or None, initial=initial)
    if request.method == 'POST' and form.is_valid():
        card = form.save()
        messages.success(request, f'Kartu “{card.name}” disimpan.')
        return redirect('card-detail', card_id=card.id)
    return render(
        request,
        'Dashboard/Cards/Form',
        props=_card_form_props('create', form, None, selected),
    )


@requires('dashboard.view_cardimage')
def card_detail(request, card_id):
    card = get_object_or_404(CardImage.objects.select_related('theme'), pk=card_id)
    return render(
        request,
        'Dashboard/Cards/Show',
        props={'card': card_payload(card)},
    )


@requires('dashboard.change_cardimage')
def card_edit(request, card_id):
    card = get_object_or_404(CardImage.objects.select_related('theme'), pk=card_id)
    submitted = inertia_data(request) if request.method == 'POST' else None
    form = CardImageForm(submitted, request.FILES or None, instance=card)
    if request.method == 'POST' and form.is_valid():
        card = form.save()
        messages.success(request, f'Kartu “{card.name}” diperbarui.')
        return redirect('card-detail', card_id=card.id)
    return render(
        request,
        'Dashboard/Cards/Form',
        props=_card_form_props('edit', form, card, card.theme_id),
    )


@require_POST
@requires('dashboard.change_cardimage')
def card_toggle(request, card_id):
    card = get_object_or_404(CardImage.objects.select_related('theme'), pk=card_id)
    card.is_active = not card.is_active
    if card.is_active and not card.is_complete:
        messages.error(
            request,
            'Kartu belum bisa diaktifkan karena gambar pixel atau foto asli belum lengkap.',
        )
        return redirect(_card_return_path(request, card))
    card.save()
    if card.is_active:
        messages.success(request, f'Kartu “{card.name}” diaktifkan.')
    else:
        messages.success(request, f'Kartu “{card.name}” dinonaktifkan.')
    return redirect(_card_return_path(request, card))


def _theme_form_props(mode, form, theme):
    values = {
        'name': form['name'].value() or '',
        'description': form['description'].value() or '',
        'status': form['status'].value() or Theme.Status.DRAFT,
    }
    return {
        'mode': mode,
        'theme': theme_payload(theme) if theme else None,
        'status_options': status_options(),
        'errors': form_errors(form) if form.is_bound else {},
        'values': values,
    }


def _card_form_props(mode, form, card, selected_theme_id):
    values = {
        'name': form['name'].value() or '',
        'theme': str(form['theme'].value() or ''),
        'description': form['description'].value() or '',
        'is_active': str(form['is_active'].value()).lower() in {'true', '1', 'on'},
    }
    return {
        'mode': mode,
        'card': card_payload(card) if card else None,
        'themes': [theme_option(theme) for theme in Theme.objects.all()],
        'selected_theme_id': selected_theme_id,
        'upload': {
            'max_megabytes': MAX_IMAGE_MB,
            'formats': 'JPG, PNG, atau WebP',
        },
        'errors': form_errors(form) if form.is_bound else {},
        'values': values,
    }


def _selected_theme_id(request):
    slug = (request.GET.get('theme') or '').strip()
    if not slug:
        return None
    theme = Theme.objects.filter(slug=slug).first()
    return theme.id if theme else None


def _card_return_path(request, card):
    return safe_next(
        request.POST.get('next') or inertia_data(request).get('next'),
        reverse('card-detail', args=[card.id]),
    )
