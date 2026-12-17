"""FastAPI server for UIBrain game data, score submissions, and local SPA delivery."""

from contextlib import asynccontextmanager
import re
import socket
import sqlite3
import sys
from typing import Literal

from fastapi import FastAPI, HTTPException, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field, field_validator, model_validator
import uvicorn

from .database import (
    BASE_DIR,
    IDEAL_MOVES_BY_DIFFICULTY,
    PUBLIC_DIR,
    count_scores,
    get_active_cards,
    get_all_boards,
    init_db,
    is_player_name_taken,
    save_score,
)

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
        cleaned = re.sub(r"[\x00-\x1f\x7f]", "", value).strip()
        if not cleaned:
            raise ValueError("Player name cannot be empty.")
        return cleaned

    @field_validator("studentId")
    @classmethod
    def clean_student_id(cls, value: str) -> str:
        return re.sub(r"[\x00-\x1f\x7f]", "", value).strip()

    @field_validator("studyProgram")
    @classmethod
    def clean_study_program(cls, value: str) -> str:
        return re.sub(r"[\x00-\x1f\x7f]", "", value).strip() or "Information Systems"

    @model_validator(mode="after")
    def validate_minimum_moves(self) -> "ScoreInput":
        min_moves = IDEAL_MOVES_BY_DIFFICULTY[self.difficulty]
        if self.moves < min_moves:
            raise ValueError(f"Moves must be at least {min_moves} for {self.difficulty}.")
        return self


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
async def add_response_headers(request: Request, call_next):
    """Apply basic security headers and cache rules for static assets."""
    response = await call_next(request)
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("X-Frame-Options", "DENY")
    response.headers.setdefault("Referrer-Policy", "no-referrer")
    path = request.url.path
    if path.startswith("/assets/"):
        response.headers.setdefault("Cache-Control", "public, max-age=31536000, immutable")
    elif path.startswith(("/images/", "/fonts/", "/audio/")):
        response.headers["Cache-Control"] = "no-cache"
    return response


@app.get("/health")
def health_check():
    """Simple readiness probe used by local startup checks."""
    return {"status": "ok", "app": "UIBrain"}


@app.get("/api/game-data")
def get_game_data():
    """Return active campus cards and category-isolated Hall Of Fame boards."""
    return {
        "cards": get_active_cards(),
        "boards": get_all_boards(limit=5),
        "lastSavedScore": None,
    }


@app.post("/api/scores")
def submit_score(payload: ScoreInput):
    """Reject duplicate player names and record a validated score into SQLite."""
    if is_player_name_taken(payload.playerName):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Player name is already taken. Please use another name or initials.",
        )

    try:
        saved = save_score(
            player_name=payload.playerName,
            student_id=payload.studentId,
            study_program=payload.studyProgram,
            theme=payload.theme,
            difficulty=payload.difficulty,
            moves=payload.moves,
            time_seconds=payload.timeSeconds,
        )
    except sqlite3.IntegrityError as exc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Player name is already taken. Please use another name or initials.",
        ) from exc

    return {
        "status": "ok",
        "savedScore": saved,
        "boards": get_all_boards(limit=5),
        "totalGamesPlayed": count_scores(),
    }


app.mount("/images", StaticFiles(directory=PUBLIC_DIR / "images"), name="images")
app.mount("/fonts", StaticFiles(directory=PUBLIC_DIR / "fonts"), name="fonts")
app.mount("/audio", StaticFiles(directory=PUBLIC_DIR / "audio"), name="audio")

if (DIST_DIR / "assets").exists():
    app.mount("/assets", StaticFiles(directory=DIST_DIR / "assets"), name="assets")


@app.get("/")
def serve_spa_index():
    """Serve the built React SPA bundle for local single-server EXPO mode."""
    index_file = DIST_DIR / "index.html"
    if not index_file.exists():
        return JSONResponse(
            {"detail": "Frontend build is missing. Run `npm run build` first."},
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        )
    return FileResponse(index_file)


def get_lan_ip() -> str | None:
    """Detect the active local Wi-Fi/LAN IPv4 address without sending network packets."""
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as sock:
            sock.connect(("8.8.8.8", 80))
            return sock.getsockname()[0]
    except OSError:
        return None


if __name__ == "__main__":
    lan_mode = "--lan" in sys.argv[1:]
    host = "0.0.0.0" if lan_mode else "127.0.0.1"
    print("UIBrain local server: http://127.0.0.1:8000")
    if lan_mode:
        lan_ip = get_lan_ip()
        if lan_ip:
            print(f"UIBrain LAN URL (same Wi-Fi): http://{lan_ip}:8000")
        else:
            print("LAN mode active on 0.0.0.0:8000 (check `ipconfig` for your IPv4 address).")
    uvicorn.run(app, host=host, port=8000)
