# UIBrain Product Specification (`PRODUCT.md`)

## 1. Overview
**UIBrain** is an interactive pixel-art memory-match web game introducing Universitas Internasional Batam (UIB) lecturers (`Dosen`), campus spaces (`Fasilitas`), and student organizations (`UKM & HMPS`). It is built for offline-ready **single-laptop EXPO booth demos** so visitors can jump in, play a fast round, learn real campus facts, and compete on category-specific leaderboards.

## 2. Tech Stack
- **Backend:** Python 3.12+ with **FastAPI** (`backend/main.py`), raw parameterized **SQLite** queries (`backend/database.py` in WAL mode), and initial dataset seeding (`backend/seed_data.py`).
- **Frontend:** **React 19** + **TypeScript** + **Vite 8** + **Tailwind CSS v4** + **Framer Motion** + **shadcn/ui** WebGL2 `<Gradient>`.
- **Database File:** Local `db.sqlite3` storing `game_campuscard` (30 cards: 10 per theme) and `game_leaderboardscore`.

## 3. Core Game Flow & Functional Rules
1. **Main Menu (`MainMenuScreen`):**
   - Split arcade view with campus illustration on the left and animated GLSL rail on the right (`START`, `OPTIONS`, `GALLERY`, `TOP 5`, and `Mute`).
   - **TOP 5 Hall of Fame Modal:** Features explicit filter tabs for Theme (`Dosen`, `Fasilitas`, `UKM & HMPS`) and Difficulty (`Easy 2x3`, `Medium 3x4`, `Hard 4x4`), reading from `boards["THEME:DIFFICULTY"]`. No generic `"SQLite"` branding appears in the UI.
2. **Loading (`LoadingScreen`):**
   - Animated 12-segment pixel progress bar inside `loading-bar-shell.png` transitioning cleanly to Mode Select.
3. **Select Theme (`SelectModeScreen`):**
   - Choose between `DOSEN`, `FASILITAS`, or `ORGANISASI`. Shows session unlock progress (`X / 10`) per category.
4. **Select Difficulty (`DifficultyScreen` + `CurvedDifficultySlider`):**
   - `EASY`: `2x3` grid, 3 pairs, 60s time limit (base 1000 pts).
   - `MEDIUM`: `3x4` grid, 6 pairs, 120s time limit (base 2000 pts).
   - `HARD`: `4x4` grid, 8 pairs, 180s time limit (base 3500 pts).
5. **Game Arena (`GameArenaScreen`):**
   - Symmetrical 3D-flip cards with theme-specific backs (`card-back-*.png`).
   - Mismatched pairs shake and pause input/timer for `800ms` before flipping closed.
   - Footer utility buttons: Sound toggle, **in-game Settings** (`SettingsPanel` modal over the active board), and Pause (`P` shortcut).
   - **Timer Pause Rule:** Countdown timer automatically pauses whenever the game is paused, checking a pair, showing a match reveal, or whenever the in-game Settings modal is open.
6. **Match Reveal (`MatchRevealOverlay`):**
   - Triggered on every match unless **Mode Seamless Match** (`skipMatchReveal`) is enabled in Settings.
   - Animates two matched pixel cards merging into one white-hot card with multi-axis impact vibration, which explodes immediately into two cards side-by-side (`Pixel Art` on the left, `Foto Asli UIB` on the right) with description text and streak badge.
7. **Settings (`OptionsScreen` & `SettingsPanel`):**
   - Controls live `AudioSettings` (`muted`, `bgmVolume`, `sfxVolume`, Test SFX) and **Mode Seamless Match** (`skipMatchReveal` toggle to skip match explosion overlays).
   - Zero player name inputs and zero `localStorage` persistence; every visitor starts fresh.
8. **Victory & Leaderboard (`VictoryScreen`):**
   - Score is calculated server-side in `backend/database.py` (`calculate_score`) so clients cannot forge points.
   - Top 5 leaderboard shown on Victory is strictly filtered to the just-played `THEME:DIFFICULTY` board.
   - Player name is mandatory and **strictly unique** (case-insensitive check via `is_player_name_taken`); duplicate submissions return HTTP `409 Conflict` prompting the visitor to enter another name or initials.
9. **Gallery (`GalleryScreen`):**
   - Filterable and searchable campus card showcase showing Pixel Art vs Real UIB Photo details for unlocked/all cards.

## 4. API Endpoints (`backend/main.py`)
- `GET /health`: Readiness check returning `{"status": "ok", "app": "UIBrain"}`.
- `GET /api/game-data`: Returns `cards`, `boards` (all 9 `"THEME:DIFFICULTY"` Top 5 lists), `lastSavedScore`, and `campusMeta`.
- `POST /api/scores`: Validates `ScoreInput` via Pydantic, rejects duplicate `playerName` (`409 Conflict`), computes score server-side, stores row in `game_leaderboardscore`, and returns `savedScore`, updated `boards`, and `totalGamesPlayed`.
- `GET /` & static mounts (`/images`, `/fonts`, `/audio`, `/assets`): Serves the built production Vite SPA (`static/dist/index.html`) for 1-server EXPO deployment.

## 5. Running Locally
- **EXPO Demo Mode (single FastAPI server on port 8000):**
  - `npm run build` then `npm run expo` -> open `http://127.0.0.1:8000`.
- **Development Mode (Vite HMR + FastAPI):**
  - `npm run start` -> open `http://127.0.0.1:5173`.
