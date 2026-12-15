"""Local SQLite database helpers for UIBrain cards and leaderboards."""

from datetime import datetime, timezone
from pathlib import Path
import sqlite3

from .seed_data import DEFAULT_LEADERBOARD_SCORES, DEFAULT_UIB_CARDS

BASE_DIR = Path(__file__).resolve().parent.parent
DB_PATH = BASE_DIR / "db.sqlite3"
PUBLIC_DIR = BASE_DIR / "frontend" / "public"

BASE_SCORE_BY_DIFFICULTY = {"EASY": 1000, "MEDIUM": 2000, "HARD": 3500}
IDEAL_MOVES_BY_DIFFICULTY = {"EASY": 3, "MEDIUM": 6, "HARD": 8}
THEMES = ("LECTURER", "LOCATION", "CLUB")
DIFFICULTIES = ("EASY", "MEDIUM", "HARD")
FOLDER_BY_THEME = {"LECTURER": "lecturers", "LOCATION": "locations", "CLUB": "clubs"}
# Lecturers with custom playing-card fronts stored as card-<sort_order>.png.
LECTURER_CARD_FRONT_ORDERS = {2, 4, 5, 6, 9, 10, 11, 12, 14, 15}
CARD_TABLE_COLUMNS = [
    "id",
    "title",
    "theme",
    "description",
    "sort_order",
    "image_pixel",
    "image_real",
    "created_at",
]


def get_connection() -> sqlite3.Connection:
    """Open the local SQLite database with row dict access and WAL mode."""
    conn = sqlite3.connect(DB_PATH, timeout=5.0)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL")
    conn.execute("PRAGMA busy_timeout=5000")
    return conn


def _versioned_image_url(url_path: str) -> str:
    """Append file modification time so the browser reloads updated local images."""
    file_path = PUBLIC_DIR / url_path.lstrip("/")
    return f"{url_path}?v={int(file_path.stat().st_mtime)}"


def get_card_image_paths(theme: str, sort_order: int) -> tuple[str, str, str]:
    """Return the pixel-art, real-photo, and optional in-game card-front paths."""
    folder = FOLDER_BY_THEME[theme]
    card_front = (
        _versioned_image_url(f"/images/{folder}/card-{sort_order}.png")
        if theme == "LECTURER" and sort_order in LECTURER_CARD_FRONT_ORDERS
        else ""
    )
    return (
        _versioned_image_url(f"/images/{folder}/pixel-{sort_order}.png"),
        _versioned_image_url(f"/images/{folder}/real-{sort_order}.jpg"),
        card_front,
    )


def format_duration(seconds: int) -> str:
    """Format an elapsed duration in seconds as MM:SS."""
    clamped = max(0, int(seconds))
    mins, secs = divmod(clamped, 60)
    return f"{mins:02d}:{secs:02d}"


def calculate_score(moves: int, time_seconds: int, difficulty: str) -> int:
    """Compute final score on the server so clients cannot forge leaderboard points."""
    base = BASE_SCORE_BY_DIFFICULTY[difficulty]
    ideal_moves = IDEAL_MOVES_BY_DIFFICULTY[difficulty]
    move_penalty = max(0, int(moves) - ideal_moves) * 35
    time_penalty = max(0, int(time_seconds)) * 8
    return max(150, base - move_penalty - time_penalty)


def _create_card_table(conn: sqlite3.Connection) -> None:
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS game_campuscard (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title VARCHAR(100) NOT NULL UNIQUE,
            theme VARCHAR(20) NOT NULL,
            description TEXT NOT NULL,
            sort_order INTEGER NOT NULL,
            image_pixel VARCHAR(255) NOT NULL,
            image_real VARCHAR(255) NOT NULL,
            created_at DATETIME NOT NULL
        )
        """
    )


def _create_score_table(conn: sqlite3.Connection) -> None:
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS game_leaderboardscore (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            player_name VARCHAR(80) NOT NULL,
            student_id VARCHAR(30) NOT NULL DEFAULT '',
            study_program VARCHAR(60) NOT NULL DEFAULT 'Information Systems',
            theme VARCHAR(20) NOT NULL,
            difficulty VARCHAR(15) NOT NULL,
            moves INTEGER NOT NULL,
            time_seconds INTEGER NOT NULL,
            score_points INTEGER NOT NULL,
            created_at DATETIME NOT NULL
        )
        """
    )


def init_db() -> None:
    """Create tables and sync seeded cards and starter leaderboard entries."""
    now_iso = datetime.now(timezone.utc).isoformat()
    with get_connection() as conn:
        _create_card_table(conn)
        _create_score_table(conn)

        # Recreate only the card table if an older schema is present; keep saved scores intact.
        existing_cols = [r["name"] for r in conn.execute("PRAGMA table_info(game_campuscard)").fetchall()]
        if existing_cols != CARD_TABLE_COLUMNS:
            conn.execute("DROP TABLE game_campuscard")
            _create_card_table(conn)

        existing_rows = conn.execute(
            "SELECT title, theme, description, image_pixel, image_real FROM game_campuscard ORDER BY id ASC"
        ).fetchall()
        expected_signature = [
            (
                item["title"],
                item["theme"],
                item["description"],
                *get_card_image_paths(item["theme"], item["sort_order"])[:2],
            )
            for item in DEFAULT_UIB_CARDS
        ]
        current_signature = [
            (r["title"], r["theme"], r["description"], r["image_pixel"], r["image_real"])
            for r in existing_rows
        ]
        if current_signature != expected_signature:
            conn.execute("DELETE FROM game_campuscard")
            for item in DEFAULT_UIB_CARDS:
                pix_img, real_img, _card_img = get_card_image_paths(item["theme"], item["sort_order"])
                conn.execute(
                    """
                    INSERT INTO game_campuscard (
                        title, theme, description, sort_order, image_pixel, image_real, created_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        item["title"],
                        item["theme"],
                        item["description"],
                        item["sort_order"],
                        pix_img,
                        real_img,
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
                        player_name, student_id, study_program, theme, difficulty,
                        moves, time_seconds, score_points, created_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        entry["player_name"],
                        entry["student_id"],
                        entry["study_program"],
                        entry["theme"],
                        entry["difficulty"],
                        entry["moves"],
                        entry["time_seconds"],
                        points,
                        now_iso,
                    ),
                )


def _row_to_card_dict(row: sqlite3.Row) -> dict:
    _, _, card_front = get_card_image_paths(row["theme"], row["sort_order"])
    return {
        "id": row["id"],
        "title": row["title"],
        "theme": row["theme"],
        "description": row["description"],
        "sortOrder": row["sort_order"],
        "imagePixel": row["image_pixel"],
        "imageReal": row["image_real"],
        "imageCard": card_front,
    }


def _row_to_score_dict(row: sqlite3.Row, rank: int | None = None) -> dict:
    data = {
        "id": row["id"],
        "playerName": row["player_name"],
        "studentId": row["student_id"],
        "studyProgram": row["study_program"],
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
    """Fetch all campus cards ordered by theme and display order."""
    with get_connection() as conn:
        rows = conn.execute(
            """
            SELECT * FROM game_campuscard
            ORDER BY theme ASC, sort_order ASC, id ASC
            """
        ).fetchall()
    return [_row_to_card_dict(row) for row in rows]


def get_leaderboard(
    limit: int = 5,
    theme: str | None = None,
    difficulty: str | None = None,
) -> list[dict]:
    """Fetch top scores optionally filtered by theme and difficulty."""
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
    student_id: str,
    study_program: str,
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
                player_name, student_id, study_program, theme, difficulty,
                moves, time_seconds, score_points, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                player_name,
                student_id,
                study_program,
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
