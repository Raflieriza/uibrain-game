"""
Controller Views untuk UIBrain • Cosmic Memory Match (Universitas Internasional Batam).

CARA KERJA INERTIA.JS DENGAN DJANGO:
1. Saat browser membuka halaman utama (`/`), Django memanggil `render(request, "Game/Index", props={...})`.
2. `django-inertia` otomatis merender `templates/base.html` beserta data `props` untuk React (`frontend/src/pages/Game/Index.tsx`).
3. Saat pemain menang dan menekan "Simpan Skor", React memanggil `router.post('/scores/', data)`.
4. Django menyimpan skor ke SQLite (`db.sqlite3`) lalu melakukan `redirect("game:index")`, sehingga Inertia otomatis memperbarui props `topFive` dan `leaderboard` di layar tanpa reload halaman penuh!
"""
import json
from django.http import HttpRequest, HttpResponse, JsonResponse
from django.shortcuts import redirect
from django.views.decorators.csrf import ensure_csrf_cookie
from django.views.decorators.http import require_GET, require_POST
from inertia import render

from .models import LeaderboardScore
from .services import (
    get_cards_payload,
    get_leaderboard_payload,
    record_player_score,
)


@ensure_csrf_cookie
@require_GET
def index(request: HttpRequest) -> HttpResponse:
    """
    Halaman utama SPA UIBrain.
    Mengirimkan daftar kartu kampus, Top 5 Leaderboard, serta metadata kampus ke React via Inertia.js.
    """
    cards = get_cards_payload()
    top_five = get_leaderboard_payload(limit=5)
    leaderboard = get_leaderboard_payload(limit=15)
    total_games_played = LeaderboardScore.objects.count()
    last_saved_score = request.session.pop("last_saved_score", None)

    return render(
        request,
        "Game/Index",
        props={
            "cards": cards,
            "topFive": top_five,
            "leaderboard": leaderboard,
            "lastSavedScore": last_saved_score,
            "campusMeta": {
                "university": "UNIVERSITAS INTERNASIONAL BATAM",
                "faculty": "Fakultas Ilmu Komputer • Sistem Informasi & Teknologi Informasi",
                "year": 2026,
                "totalGamesPlayed": total_games_played,
            },
        },
    )


@require_POST
def submit_score(request: HttpRequest) -> HttpResponse:
    """
    Menerima pengiriman skor kemenangan dari React (`router.post('/scores/', ...)` atau fetch JSON),
    menyimpannya ke database SQLite, lalu mengembalikan respon sesuai protokol Inertia atau JSON.
    """
    try:
        payload = json.loads(request.body.decode("utf-8"))
    except (ValueError, UnicodeDecodeError):
        payload = request.POST.dict()

    player_name = str(payload.get("playerName", "Mahasiswa UIB"))
    # Mendukung field `npm` maupun `nim` agar fleksibel
    npm = str(payload.get("npm") or payload.get("nim") or "")
    program_studi = str(payload.get("programStudi", "Sistem Informasi"))
    theme = str(payload.get("theme", "FASILITAS"))
    difficulty = str(payload.get("difficulty", "MEDIUM"))

    try:
        moves = int(payload.get("moves", 6))
        time_seconds = int(payload.get("timeSeconds", 30))
    except (TypeError, ValueError):
        return JsonResponse(
            {"status": "error", "message": "Data langkah atau waktu tidak valid."},
            status=400,
        )

    score_obj = record_player_score(
        player_name=player_name,
        nim=npm,
        program_studi=program_studi,
        theme=theme,
        difficulty=difficulty,
        moves=moves,
        time_seconds=time_seconds,
    )

    saved_payload = {
        "id": score_obj.id,
        "playerName": score_obj.player_name,
        "npm": score_obj.nim,
        "nim": score_obj.nim,
        "programStudi": score_obj.program_studi,
        "theme": score_obj.theme,
        "difficulty": score_obj.difficulty,
        "moves": score_obj.moves,
        "timeSeconds": score_obj.time_seconds,
        "formattedTime": score_obj.formatted_time,
        "scorePoints": score_obj.score_points,
    }

    # Jika request berasal dari Inertia `router.post()`, redirect kembali ke index
    # agar props `topFive`, `leaderboard`, dan `lastSavedScore` otomatis ter-update.
    if request.headers.get("X-Inertia"):
        request.session["last_saved_score"] = saved_payload
        return redirect("game:index")

    updated_leaderboard = get_leaderboard_payload(limit=15)
    return JsonResponse(
        {
            "status": "ok",
            "savedScore": saved_payload,
            "leaderboard": updated_leaderboard,
        }
    )
