"""SQLite database helpers for UIBrain cards and category leaderboards."""

from datetime import datetime, timezone
import os
from pathlib import Path
import sqlite3

from .seed_data import DEFAULT_LEADERBOARD_SCORES, DEFAULT_UIB_CARDS

BASE_DIR = Path(__file__).resolve().parent.parent
# Serverless environments have a read-only repo filesystem, so store ephemeral SQLite data in /tmp.
DB_PATH = Path("/tmp/db.sqlite3") if os.environ.get("VERCEL") else BASE_DIR / "db.sqlite3"
_db_initialized = False

BASE_SCORE_BY_DIFFICULTY = {"EASY": 1000, "MEDIUM": 2000, "HARD": 3500}
IDEAL_MOVES_BY_DIFFICULTY = {"EASY": 3, "MEDIUM": 6, "HARD": 8}
THEMES = ("DOSEN", "FASILITAS", "ORGANISASI")
DIFFICULTIES = ("EASY", "MEDIUM", "HARD")


def _open_raw_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH, timeout=5.0)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL")
    conn.execute("PRAGMA busy_timeout=5000")
    return conn


def get_connection() -> sqlite3.Connection:
    """Open a SQLite connection, lazily initializing tables on fresh serverless containers."""
    if not _db_initialized:
        init_db()
    return _open_raw_connection()


def get_card_image_paths(theme: str, sort_order: int) -> tuple[str, str]:
    """Return the pixel-art and real-photo URL paths for a campus card."""
    folder_by_theme = {"DOSEN": "dosen", "FASILITAS": "fasilitas", "ORGANISASI": "ukm"}
    folder = folder_by_theme.get(theme, "fasilitas")
    return (
        f"/images/{folder}/pixel-{sort_order}.png",
        f"/images/{folder}/real-{sort_order}.jpg",
    )


def format_duration(seconds: int) -> str:
    """Format an elapsed duration in seconds as MM:SS."""
    clamped = max(0, int(seconds))
    mins, secs = divmod(clamped, 60)
    return f"{mins:02d}:{secs:02d}"


def calculate_score(moves: int, time_seconds: int, difficulty: str) -> int:
    """Compute final score server-side so clients cannot forge leaderboard points."""
    base = BASE_SCORE_BY_DIFFICULTY.get(difficulty, 2000)
    ideal_moves = IDEAL_MOVES_BY_DIFFICULTY.get(difficulty, 6)
    move_penalty = max(0, int(moves) - ideal_moves) * 35
    time_penalty = max(0, int(time_seconds)) * 8
    return max(150, base - move_penalty - time_penalty)


def _create_tables(conn: sqlite3.Connection) -> None:
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS game_campuscard (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title VARCHAR(100) NOT NULL UNIQUE,
            theme VARCHAR(20) NOT NULL DEFAULT 'FASILITAS',
            category_label VARCHAR(50) NOT NULL DEFAULT 'FASILITAS UIB',
            constellation_code VARCHAR(30) NOT NULL DEFAULT 'UIB-01',
            subtitle VARCHAR(140) NOT NULL DEFAULT 'UNIVERSITAS INTERNASIONAL BATAM',
            description TEXT NOT NULL DEFAULT '',
            accent_color VARCHAR(20) NOT NULL DEFAULT '#d4a359',
            sky_color_top VARCHAR(20) NOT NULL DEFAULT '#0e1329',
            sky_color_bottom VARCHAR(20) NOT NULL DEFAULT '#1c254a',
            pixel_art_key VARCHAR(40) NOT NULL DEFAULT 'gedung_utama',
            image_pixel VARCHAR(255) NOT NULL DEFAULT '',
            image_real VARCHAR(255) NOT NULL DEFAULT '',
            sort_order INTEGER NOT NULL DEFAULT 1,
            is_active BOOLEAN NOT NULL DEFAULT 1,
            created_at DATETIME NOT NULL
        )
        """
    )
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS game_leaderboardscore (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            player_name VARCHAR(80) NOT NULL,
            nim VARCHAR(30) NOT NULL DEFAULT '',
            program_studi VARCHAR(60) NOT NULL DEFAULT 'Sistem Informasi',
            theme VARCHAR(20) NOT NULL DEFAULT 'FASILITAS',
            difficulty VARCHAR(15) NOT NULL DEFAULT 'MEDIUM',
            moves INTEGER NOT NULL,
            time_seconds INTEGER NOT NULL,
            score_points INTEGER NOT NULL DEFAULT 0,
            created_at DATETIME NOT NULL
        )
        """
    )


def init_db() -> None:
    """Create tables and seed default cards and scores when the database is empty."""
    global _db_initialized
    now_iso = datetime.now(timezone.utc).isoformat()
    with _open_raw_connection() as conn:
        _create_tables(conn)

        card_count = conn.execute("SELECT COUNT(*) FROM game_campuscard").fetchone()[0]
        if card_count < len(DEFAULT_UIB_CARDS):
            conn.execute("DELETE FROM game_campuscard")
            for item in DEFAULT_UIB_CARDS:
                pix_img, real_img = get_card_image_paths(item["theme"], item["sort_order"])
                conn.execute(
                    """
                    INSERT INTO game_campuscard (
                        title, theme, category_label, constellation_code, subtitle,
                        description, accent_color, sky_color_top, sky_color_bottom,
                        pixel_art_key, image_pixel, image_real, sort_order, is_active, created_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
                    """,
                    (
                        item["title"],
                        item["theme"],
                        item["category_label"],
                        item["constellation_code"],
                        item["subtitle"],
                        item["description"],
                        item["accent_color"],
                        item["sky_color_top"],
                        item["sky_color_bottom"],
                        item["pixel_art_key"],
                        pix_img,
                        real_img,
                        item["sort_order"],
                        now_iso,
                    ),
                )

        score_count = conn.execute("SELECT COUNT(*) FROM game_leaderboardscore").fetchone()[0]
        if score_count == 0:
            for entry in DEFAULT_LEADERBOARD_SCORES:
                points = calculate_score(entry["moves"], entry["time_seconds"], entry["difficulty"])
                conn.execute(
                    """
                    INSERT INTO game_leaderboardscore (
                        player_name, nim, program_studi, theme, difficulty,
                        moves, time_seconds, score_points, created_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        entry["player_name"],
                        entry["nim"],
                        entry["program_studi"],
                        entry["theme"],
                        entry["difficulty"],
                        entry["moves"],
                        entry["time_seconds"],
                        points,
                        now_iso,
                    ),
                )
    _db_initialized = True


def _row_to_card_dict(row: sqlite3.Row) -> dict:
    pix_fallback, real_fallback = get_card_image_paths(row["theme"], row["sort_order"])
    return {
        "id": row["id"],
        "title": row["title"],
        "theme": row["theme"],
        "category": row["category_label"],
        "subtitle": row["subtitle"],
        "description": row["description"],
        "accentColor": row["accent_color"],
        "sortOrder": row["sort_order"],
        "imagePixel": row["image_pixel"] or pix_fallback,
        "imageReal": row["image_real"] or real_fallback,
    }


def _row_to_score_dict(row: sqlite3.Row, rank: int | None = None) -> dict:
    data = {
        "id": row["id"],
        "playerName": row["player_name"],
        "npm": row["nim"],
        "programStudi": row["program_studi"],
        "theme": row["theme"],
        "difficulty": row["difficulty"],
        "moves": row["moves"],
        "timeSeconds": row["time_seconds"],
        "formattedTime": format_duration(row["time_seconds"]),
        "scorePoints": row["score_points"],
    }
    if rank is not None:
        data["rank"] = rank
    return data


def get_active_cards() -> list[dict]:
    """Fetch all active campus cards ordered by theme and display order."""
    with get_connection() as conn:
        rows = conn.execute(
            """
            SELECT * FROM game_campuscard
            WHERE is_active = 1
            ORDER BY theme ASC, sort_order ASC, id ASC
            """
        ).fetchall()
    return [_row_to_card_dict(row) for row in rows]


def get_leaderboard(
    limit: int = 5,
    theme: str | None = None,
    difficulty: str | None = None,
) -> list[dict]:
    """Fetch top scores optionally filtered by exact theme and difficulty."""
    safe_limit = max(1, min(100, int(limit)))
    clauses: list[str] = []
    params: list = []

    if theme:
        clauses.append("theme = ?")
        params.append(theme)
    if difficulty:
        clauses.append("difficulty = ?")
        params.append(difficulty)

    where_sql = f"WHERE {' AND '.join(clauses)}" if clauses else ""
    params.append(safe_limit)

    with get_connection() as conn:
        rows = conn.execute(
            f"""
            SELECT * FROM game_leaderboardscore
            {where_sql}
            ORDER BY score_points DESC, time_seconds ASC, moves ASC, created_at ASC
            LIMIT ?
            """,
            params,
        ).fetchall()
    return [_row_to_score_dict(row, rank=idx) for idx, row in enumerate(rows, start=1)]


def get_all_boards(limit: int = 5) -> dict[str, list[dict]]:
    """Build top-N leaderboards keyed by 'THEME:DIFFICULTY' so categories never mix."""
    return {
        f"{theme}:{difficulty}": get_leaderboard(limit=limit, theme=theme, difficulty=difficulty)
        for theme in THEMES
        for difficulty in DIFFICULTIES
    }


def is_player_name_taken(player_name: str) -> bool:
    """Return True if a trimmed player name already exists (case-insensitive)."""
    clean = player_name.strip()
    if not clean:
        return False
    with get_connection() as conn:
        row = conn.execute(
            "SELECT 1 FROM game_leaderboardscore WHERE LOWER(TRIM(player_name)) = LOWER(?) LIMIT 1",
            (clean,),
        ).fetchone()
    return row is not None


def count_scores() -> int:
    """Return total recorded games across all themes and difficulties."""
    with get_connection() as conn:
        return int(conn.execute("SELECT COUNT(*) FROM game_leaderboardscore").fetchone()[0])


def save_score(
    player_name: str,
    npm: str,
    program_studi: str,
    theme: str,
    difficulty: str,
    moves: int,
    time_seconds: int,
) -> dict:
    """Insert a new leaderboard entry and compute its rank within that theme and difficulty."""
    points = calculate_score(moves, time_seconds, difficulty)
    now_iso = datetime.now(timezone.utc).isoformat()

    with get_connection() as conn:
        cur = conn.execute(
            """
            INSERT INTO game_leaderboardscore (
                player_name, nim, program_studi, theme, difficulty,
                moves, time_seconds, score_points, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                player_name,
                npm,
                program_studi,
                theme,
                difficulty,
                moves,
                time_seconds,
                points,
                now_iso,
            ),
        )
        new_id = cur.lastrowid
        row = conn.execute(
            "SELECT * FROM game_leaderboardscore WHERE id = ?",
            (new_id,),
        ).fetchone()
        rank = conn.execute(
            """
            SELECT COUNT(*) + 1 FROM game_leaderboardscore
            WHERE theme = ? AND difficulty = ? AND (
                score_points > ?
                OR (score_points = ? AND time_seconds < ?)
                OR (score_points = ? AND time_seconds = ? AND moves < ?)
            )
            """,
            (theme, difficulty, points, points, time_seconds, points, time_seconds, moves),
        ).fetchone()[0]

    return _row_to_score_dict(row, rank=int(rank))
