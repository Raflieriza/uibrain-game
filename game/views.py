from django.shortcuts import redirect
from django.views.decorators.http import require_POST
from inertia import render

from .board import LEVELS, PlayError, level_spec, load_board, notice_text, replace_board, theme_choices


def landing(request):
    return render(request, 'Game/Landing')


def difficulty(request):
    selected = request.GET.get('level', '')
    if selected and level_spec(selected) is None:
        selected = ''
    return render(
        request,
        'Game/Difficulty',
        props={
            'levels': list(LEVELS),
            'selected': selected,
        },
    )


def themes(request):
    level_name = request.GET.get('level', '')
    try:
        choices = theme_choices(level_name)
    except PlayError:
        return redirect('game-difficulty')
    return render(
        request,
        'Game/Themes',
        props={
            'level': level_name,
            'themes': choices,
            'notice': notice_text(request.GET.get('notice', '')),
        },
    )


def play(request, slug):
    level_name = request.GET.get('level', '')
    try:
        board = load_board(request, slug, level_name)
    except PlayError as error:
        spec = level_spec(level_name)
        if spec is None:
            return redirect('game-difficulty')
        return redirect(f'/bermain/tema/?level={level_name}&notice={error.code}')
    return render(request, 'Game/Play', props={'board': board})


@require_POST
def play_again(request, slug):
    level_name = request.GET.get('level', '')
    try:
        replace_board(request, slug, level_name)
    except PlayError as error:
        spec = level_spec(level_name)
        if spec is None:
            return redirect('game-difficulty')
        return redirect(f'/bermain/tema/?level={level_name}&notice={error.code}')
    return redirect(f'/bermain/{slug}/?level={level_name}')
