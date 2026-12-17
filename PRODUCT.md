# UIBrain Product Specification (`PRODUCT.md`)

## 1. Overview

**UIBrain** is an English-language interactive pixel-art memory-match web game introducing Universitas Internasional Batam (UIB) lecturers (`Lecturers`), campus locations (`Locations`), and student clubs (`UKM`). It is built for offline-ready **single-laptop EXPO booth demos** so visitors can jump in, play a fast round, learn real campus facts, and compete on category-specific leaderboards.

## 2. Tech Stack

- **Backend:** Python 3.12+ with **FastAPI** (`backend/main.py`), raw parameterized **SQLite** queries (`backend/database.py` in WAL mode), and initial dataset seeding (`backend/seed_data.py`).
- **Frontend:** **React 19** + **TypeScript** + **Vite 8** + **Tailwind CSS v4** + **Framer Motion** + **shadcn/ui** WebGL2 `<Gradient>`.
- **Database File:** Local `db.sqlite3` storing `game_campuscard` (44 cards: 20 Lecturers, 10 Locations, 14 UKM) and `game_leaderboardscore` (empty by default).

## 3. Core Game Flow & Functional Rules

1. **Main Menu (`MainMenuScreen`):**
   - Full-viewport bright gradient showcase featuring campus characters on the left, a clear vertical divider line, and the looping mascot + actions (`START`, `OPTIONS`, `GALLERY`, `HALL OF FAME`, and `Mute`) on the right.
   - **Hall Of Fame Modal:** Features explicit filter tabs for Theme (`Lecturers`, `Locations`, `UKM`) and Difficulty (`Easy 2x3`, `Medium 3x4`, `Hard 4x4`), reading from `boards["THEME:DIFFICULTY"]`. No database engine branding appears in the UI.
2. **Loading (`LoadingScreen`):**
   - Animated 12-segment pixel progress bar inside `loading-bar-shell.png` transitioning cleanly to Mode Select.
3. **Select Theme (`SelectModeScreen`):**
   - Choose between `LECTURER` (`Lecturers`), `LOCATION` (`Locations`), or `CLUB` (`UKM`) via shadow-free cosmic portal frames.
4. **Select Difficulty (`DifficultyScreen` + `DifficultySlider`):**
   - Animated card-count visualizer sits on the left (`2x3`, `3x4`, `4x4` preview), enlarged companions sit closely above the looping cosmic arc slider (which shakes and emits sparks on change), and `START GAME` anchors the right column.
   - `EASY`: `2x3` grid, 3 pairs, 60s time limit (base 1000 pts).
   - `MEDIUM`: `3x4` grid, 6 pairs, 120s time limit (base 2000 pts).
   - `HARD`: `4x4` grid, 8 pairs, 180s time limit (base 3500 pts).
5. **Game Arena (`GameArenaScreen`):**
   - Top bar contains structured Mode / Pairs / Moves stats, a slim progress bar with enlarged animated countdown numerals (flashing cleanly when `<= 12s`), and a single `PAUSE` button (`P` / `Escape` shortcuts), leaving the middle to bottom exclusively for the cards.
   - Symmetrical 3D-flip cards with theme-specific backs (`card-back-*.png`) and custom card fronts (`card-*.png`) on `LECTURER` cards.
   - Mismatched pairs shake and pause input/timer for `800ms` before flipping closed.
   - Fullscreen darkened and blurred Time's Up modal frames large `"TIME'S UP!"` text between split character sprites with pair tally and `RESTART LEVEL` / `MAIN MENU` actions.
   - **You Win! Popup -> Victory Summary:** Completing all pairs opens a fullscreen darkened/blurred `"YOU WIN!"` celebration modal flanked by 4 corner character sprites (`you-win-*.png`), with a `CONTINUE` button leading to the summary and Hall Of Fame submission screen (`VictoryScreen`).
   - **Timer Pause Rule:** Countdown timer automatically pauses whenever the game menu, a pair check, a match reveal, or the in-game Options modal is open (never showing a `"PAUSED"` badge).
6. **Match Reveal (`MatchRevealModal`):**
   - Triggered on every match unless **Seamless Match Mode** (`skipMatchReveal`) is enabled in Options.
   - Banner reads `"MATCHED!"`; two matched cards merge into one white-hot card with multi-axis impact vibration, which explodes immediately into side-by-side `Pixel Art` and real photo cards with description text and streak badge.
7. **Options (`OptionsScreen` & `SettingsPanel`):**
   - Controls live `AudioSettings` (`muted`, `bgmVolume`, `sfxVolume`, Test SFX) and **Seamless Match Mode** (`skipMatchReveal` toggle to skip match explosion overlays).
   - Zero player name inputs and zero `localStorage` persistence; every visitor starts fresh.
8. **Victory & Leaderboard (`VictoryScreen`):**
   - Score is calculated server-side in `backend/database.py` (`calculate_score`) so clients cannot forge points.
   - Hall Of Fame leaderboard shown on Victory is strictly filtered to the just-played `THEME:DIFFICULTY` board.
   - Score submission accepts `playerName`, optional `studentId`, and `studyProgram`.
   - Player name is mandatory and **strictly unique** (case-insensitive check via `is_player_name_taken`); duplicate submissions return HTTP `409 Conflict` prompting the visitor to enter another name or initials.
9. **Gallery (`GalleryScreen`):**
   - Directly browsable, filterable, and searchable campus catalog displaying lecturer pixel art portraits, club logos, and matching pixel art vs verified UIB campus photos alongside `Real Image!` inspection modals (no lock or unlock counter gating).

## 4. API Endpoints (`backend/main.py`)

- `GET /health`: Readiness check returning `{"status": "ok", "app": "UIBrain"}`.
- `GET /api/game-data`: Returns `cards` and `boards` (all 9 `"THEME:DIFFICULTY"` Hall Of Fame lists) and `lastSavedScore`.
- `POST /api/scores`: Validates `ScoreInput` via Pydantic, rejects duplicate `playerName` (`409 Conflict`), computes score server-side, stores row in `game_leaderboardscore`, and returns `savedScore`, updated `boards`, and `totalGamesPlayed`.
- `GET /` & static mounts (`/images`, `/fonts`, `/audio`, `/assets`): Serves the built production Vite SPA (`static/dist/index.html`) for 1-server EXPO deployment.

## 5. Running Locally

- **EXPO Demo Mode (single FastAPI server on port 8000):**
  - `npm run build` then `npm run expo` -> open `http://127.0.0.1:8000` (or `npm run expo:lan` for same-Wi-Fi access).
- **Development Mode (Vite HMR + FastAPI):**
  - `npm run start` -> open `http://127.0.0.1:5173`.
