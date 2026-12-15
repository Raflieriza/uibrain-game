"""FastAPI server for UIBrain game data, score submissions, and static SPA delivery."""

from contextlib import asynccontextmanager
from typing import Literal

from fastapi import FastAPI, HTTPException, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field, field_validator

from .database import (
    BASE_DIR,
    count_scores,
    get_active_cards,
    get_all_boards,
    init_db,
    is_player_name_taken,
    save_score,
)

PUBLIC_DIR = BASE_DIR / "frontend" / "public"
DIST_DIR = BASE_DIR / "static" / "dist"


class ScoreInput(BaseModel):
    """Validated request body for saving a completed game score."""

    playerName: str = Field(min_length=1, max_length=80)
    studentId: str = Field(default="", max_length=30)
    studyProgram: str = Field(default="Information Systems", max_length=60)
    theme: Literal["LECTURER", "LOCATION", "CLUB"]
    difficulty: Literal["EASY", "MEDIUM", "HARD"]
    moves: int = Field(ge=1, le=500)
    timeSeconds: int = Field(ge=1, le=3600)

    @field_validator("playerName")
    @classmethod
    def clean_player_name(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Player name cannot be empty.")
        return cleaned

    @field_validator("studentId")
    @classmethod
    def clean_student_id(cls, value: str) -> str:
        return value.strip()

    @field_validator("studyProgram")
    @classmethod
    def clean_study_program(cls, value: str) -> str:
        return value.strip() or "Information Systems"


@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Ensure SQLite tables and initial card data exist before serving requests."""
    init_db()
    yield


app = FastAPI(title="UIBrain API", version="2.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://127.0.0.1:5173", "http://localhost:5173"],
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


@app.middleware("http")
async def add_static_cache_headers(request: Request, call_next):
    """Cache local images, fonts, audio, and hashed JS/CSS bundles across screen switches."""
    response = await call_next(request)
    path = request.url.path
    if path.startswith("/assets/"):
        response.headers.setdefault("Cache-Control", "public, max-age=31536000, immutable")
    elif path.startswith(("/images/", "/fonts/", "/audio/")):
        response.headers.setdefault("Cache-Control", "public, max-age=604800")
    return response


@app.get("/health")
def health_check():
    """Simple readiness probe used by local startup scripts."""
    return {"status": "ok", "app": "UIBrain"}


@app.get("/api/game-data")
def get_game_data():
    """Return active campus cards, category-isolated boards, and campus metadata."""
    return {
        "cards": get_active_cards(),
        "boards": get_all_boards(limit=5),
        "lastSavedScore": None,
        "campusMeta": {
            "university": "UNIVERSITAS INTERNASIONAL BATAM",
            "faculty": "Faculty of Computer Science - Information Systems & Information Technology",
            "year": 2026,
            "totalGamesPlayed": count_scores(),
        },
    }


@app.post("/api/scores")
def submit_score(payload: ScoreInput):
    """Reject duplicate player names and record a validated score into SQLite."""
    if is_player_name_taken(payload.playerName):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Player name is already taken. Please use another name or initials.",
        )

    saved = save_score(
        player_name=payload.playerName,
        student_id=payload.studentId,
        study_program=payload.studyProgram,
        theme=payload.theme,
        difficulty=payload.difficulty,
        moves=payload.moves,
        time_seconds=payload.timeSeconds,
    )
    return {
        "status": "ok",
        "savedScore": saved,
        "boards": get_all_boards(limit=5),
        "totalGamesPlayed": count_scores(),
    }


if (PUBLIC_DIR / "images").exists():
    app.mount("/images", StaticFiles(directory=PUBLIC_DIR / "images"), name="images")

if (PUBLIC_DIR / "fonts").exists():
    app.mount("/fonts", StaticFiles(directory=PUBLIC_DIR / "fonts"), name="fonts")

if (PUBLIC_DIR / "audio").exists():
    app.mount("/audio", StaticFiles(directory=PUBLIC_DIR / "audio"), name="audio")

if (DIST_DIR / "assets").exists():
    app.mount("/assets", StaticFiles(directory=DIST_DIR / "assets"), name="assets")


@app.get("/")
def serve_spa_index():
    """Serve the built React SPA bundle for expo offline demo mode."""
    index_file = DIST_DIR / "index.html"
    if not index_file.exists():
        return JSONResponse(
            {"detail": "Frontend build is missing. Run `npm run build` first."},
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        )
    return FileResponse(index_file)
