# UIBrain

**UIBrain** is a local pixel-art memory-match web game introducing **Universitas Internasional Batam (UIB)** lecturers (`Lecturers`), campus locations (`Locations`), and student clubs (`UKM`).

It runs completely offline on one laptop for EXPO booth demos using **FastAPI + SQLite** on the backend and **React + TypeScript + Vite + Tailwind CSS v4** on the frontend.

---

## Quick Start (Windows PowerShell)

### 1. First-time setup

```powershell
python -m venv .venv
.venv\Scripts\pip install -r requirements.txt
npm install
```

### 2. Run in EXPO Demo Mode (recommended for demos)

This builds the frontend once and serves everything from one FastAPI server on port `8000`:

```powershell
npm run build
npm run expo
```

Open `http://127.0.0.1:8000` in your browser.

To let other devices on the **same Wi-Fi / LAN** open the game:

```powershell
npm run expo:lan
```

The terminal prints both `http://127.0.0.1:8000` and `http://<your-local-ip>:8000`. If Windows Firewall prompts, allow access on Private networks.

### 3. Run in Development Mode (live reload while coding)

```powershell
npm run start
```

Open `http://127.0.0.1:5173`. Vite proxies `/api` and `/health` requests automatically to FastAPI on port `8000`.

### 4. Useful checks

```powershell
.venv\Scripts\python -m py_compile backend\database.py backend\main.py backend\seed_data.py
npm run typecheck; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }; npm run build
```

---

## How the Whole App Flows

```text
Browser opens http://127.0.0.1:8000
  |
  v
FastAPI (backend/main.py) serves static/dist/index.html
  |
  v
React boots (frontend/src/main.tsx -> AppBootstrap)
  |-- fetches GET /api/game-data
  |     |-- backend/database.py reads db.sqlite3 (auto-creates & seeds on first run)
  |     `-- returns 44 cards + 9 isolated leaderboards ("THEME:DIFFICULTY")
  v
App.tsx mounts persistent <GradientBackground /> + 1x1 stacked screen container
  |
  |-- MainMenuScreen   (Start, Options, Gallery, Hall Of Fame modal, Mute)
  |     |-- OptionsScreen  (Audio volumes, mute, test SFX, Seamless Match Mode)
  |     `-- GalleryScreen  (Filter + search all 44 cards, Pixel vs Real photo modal)
  |
  `-- START -> LoadingScreen (12-segment bar; preloads next chunks & images)
                |
                v
              SelectModeScreen (Lecturers, Locations, or UKM portal windows)
                |
                v
              DifficultyScreen (Easy 2x3 / Medium 3x4 / Hard 4x4 + curved slider)
                |
                v
              GameArenaScreen (Timer, flip matching, optional MatchRevealModal)
                |-- Time hits 0 -> TIME'S UP overlay (Restart / Main Menu)
                `-- All pairs matched -> YOU WIN! overlay -> VictoryScreen
                                                              |
                                                              |-- Submit form -> POST /api/scores
                                                              |     |-- Duplicate name -> 409 Conflict
                                                              |     `-- Valid -> server computes score,
                                                              |         saves to SQLite, returns fresh boards
                                                              `-- Play Again / Home
```

### Step-by-step walkthrough

1. **Startup:** When the server starts, `backend/main.py` calls `init_db()` in `backend/database.py`. If `db.sqlite3` does not exist yet (or `game_campuscard` has an old layout), it creates the tables and seeds 44 cards (`20` Lecturers, `10` Locations, `14` UKM) from `backend/seed_data.py`. Leaderboards start empty.
2. **Data load:** `frontend/src/main.tsx` fetches `GET /api/game-data` and passes `cards` and `boards` into `frontend/src/App.tsx`.
3. **Persistent backdrop & audio:** `App.tsx` renders the WebGL2 `<GradientBackground />` behind every screen so transitions stay smooth with zero white flash or scrollbar flicker. Menu music loops on menus and switches to game music inside `GameArenaScreen`.
4. **Playing a round:** `GameArenaScreen.tsx` shuffles a deck from the chosen theme, pauses the countdown timer whenever a modal is open (`Pause`, `Options`, `MatchRevealModal`, or mismatch delay), and enforces server-side scoring once you win.
5. **Saving a score:** `VictoryScreen.tsx` posts `{ playerName, studentId, studyProgram, theme, difficulty, moves, timeSeconds }` to `POST /api/scores`. The backend checks for case-insensitive duplicate names (`409 Conflict`), calculates the final score in Python (`calculate_score`), stores the row in `db.sqlite3`, and sends back updated top-5 boards for every `THEME:DIFFICULTY` pair.

---

## Project Structure (What Does What)

### Root files

| File | Purpose |
| --- | --- |
| `package.json` | Frontend dependencies and scripts (`start`, `build`, `expo`, `typecheck`). |
| `requirements.txt` | Python dependencies (`fastapi`, `uvicorn`, `pydantic`). |
| `vite.config.ts` | Bundles `frontend/` into `static/dist/` and proxies `/api` + `/health` in dev. |
| `tsconfig.json` | TypeScript compiler rules (strict mode, unused locals/params flagged). |
| `index.html` | Minimal HTML entry shell that loads `frontend/src/main.tsx`. |
| `AGENTS.md` | Hard invariants and rules for contributors and coding agents. |
| `PRODUCT.md` | Product requirements, game rules, and API contract. |
| `DESIGN.md` | Visual identity, CSS tokens, offline fonts, and asset guide. |

### Backend (`backend/`)

| File | Purpose |
| --- | --- |
| `backend/main.py` | FastAPI app: mounts `/images`, `/fonts`, `/audio`, `/assets`, serves the built SPA, and exposes `GET /health`, `GET /api/game-data`, and `POST /api/scores`. |
| `backend/database.py` | Plain parameterized `sqlite3` helpers: schema creation, seeding, versioned image URLs (`?v=<mtime>`), scoring (`calculate_score`), duplicate-name checking, and board queries. |
| `backend/seed_data.py` | The 39 UIB cards (`title`, `theme`, `description`, `sort_order`). |

### Frontend (`frontend/`)

| Path | Purpose |
| --- | --- |
| `frontend/src/main.tsx` | Fetches `/api/game-data` and renders `<App />` (or a retry screen if the backend is offline). |
| `frontend/src/App.tsx` | Top-level state machine: active screen, chosen theme/difficulty, audio settings, `skipMatchReveal` toggle, and `1x1` stacked transition grid. |
| `frontend/src/types/game.ts` | Shared TypeScript types, `MODE_OPTIONS`, `MODE_BY_KEY`, `DIFFICULTY_OPTIONS`, `estimateScore`, and `formatDuration`. |
| `frontend/src/utils/sound.ts` | Audio playback helpers (`startBgm`, `setBgmTrack`, `applyAudioSettings`, `playClick`, `playHover`, and Web Audio synth cues) plus `getDefaultAudioSettings`. |
| `frontend/css/app.css` | Offline `@font-face` declarations, Tailwind v4 theme tokens, `.px-panel*` / `.px-bevel*` UI styles, and game keyframe animations. |

### Screens (`frontend/src/components/screens/`)

| Screen | Purpose |
| --- | --- |
| `MainMenuScreen.tsx` | Landing page with hero illustration, looping mascot, main buttons, mute toggle, and Hall Of Fame modal. |
| `LoadingScreen.tsx` | 12-segment pixel loading bar that preloads next screens and hero artwork. |
| `SelectModeScreen.tsx` | 3-column portal selector (`Lecturers`, `Locations`, `UKM`). |
| `DifficultyScreen.tsx` | Card-count preview, companion art, curved difficulty slider, and `START GAME` button. |
| `GameArenaScreen.tsx` | Core memory game board, HUD, timer bar, pause menu, in-game options modal, Time's Up overlay, and You Win overlay. |
| `VictoryScreen.tsx` | Summary stats (`TIME`, `MOVES`, `SCORE`), score submission form, and filtered Hall Of Fame board. |
| `GalleryScreen.tsx` | Filterable and searchable catalog of all 39 cards with Pixel Art vs Real Image modal. |
| `OptionsScreen.tsx` | Standalone settings page wrapping `SettingsPanel`. |

### Reusable Game Components (`frontend/src/components/game/`)

| Component | Purpose |
| --- | --- |
| `GradientBackground.tsx` | Persistent WebGL2 `<Gradient>` backdrop rendered behind every screen. |
| `MascotEmblem.tsx` | Animated UIBrain mascot (`mascot-loop.webp`) used on Main Menu and Loading. |
| `GameButton.tsx` | Unified 3D beveled arcade button (`teal`, `blue`, `lavender`, `rose`). |
| `RibbonBanner.tsx` | Pixel ribbon header banner (`banner-ice.png`). |
| `GameBadge.tsx` | Small beveled status badge (`teal`, `gold`, `lavender`). |
| `ModePortalCard.tsx` | Category window card with spinning sunburst hover glow. |
| `DifficultySlider.tsx` | Curved arc difficulty selector with spark burst and shake feedback. |
| `TimerBar.tsx` | Arena countdown bar with flashing urgency and paused state badge. |
| `MemoryCard.tsx` | 3D-flip playing card with theme back and pixel art (or custom lecturer card) front. |
| `MatchRevealModal.tsx` | Match celebration modal merging two cards into a burst revealing Pixel Art and Real Image. |
| `SettingsPanel.tsx` | Shared audio sliders, mute button, test SFX, and Seamless Match Mode toggle. |

### Third-Party UI & Helpers

| Path | Purpose |
| --- | --- |
| `frontend/src/components/ui/gradient.tsx` | shadcn WebGL2 `<Gradient>` component. |
| `frontend/src/components/ui/background-canvas.tsx` | Shared canvas wrapper used by `<Gradient>`. |
| `frontend/src/lib/background-runtime.ts` | Runtime loop backing `<Gradient>`. |
| `frontend/src/lib/utils.ts` | `cn()` class merging helper. |

### Assets (`frontend/public/`)

- `frontend/public/audio/`: `bgm-menu.mp3`, `bgm-game.mp3`, `click.mp3`.
- `frontend/public/fonts/`: Offline `.ttf` / `.woff2` fonts (`Jersey 10`, `Press Start 2P`, `VT323`, `Nunito`).
- `frontend/public/images/ui/`: UI artwork (portal windows, banners, mascot loop, character art, card backs, sunburst glow, loading bar shell).
- `frontend/public/images/lecturers/`, `locations/`, `clubs/`: Pixel art (`pixel-<n>.png`), real photos (`real-<n>.jpg`), and custom lecturer card fronts (`card-<n>.png`).

---

## Game Rules & Scoring

| Difficulty | Grid | Pairs | Time Limit | Base Score |
| --- | --- | --- | --- | --- |
| `EASY` | `2x3` | 3 | 60s | 1000 |
| `MEDIUM` | `3x4` | 6 | 120s | 2000 |
| `HARD` | `4x4` | 8 | 180s | 3500 |

Final scores are computed **only on the server** inside `backend/database.py` (`calculate_score`):

```text
score = max(150, base - max(0, moves - pairs) * 35 - time_seconds * 8)
```

- Leaderboards are strictly isolated by `THEME:DIFFICULTY` (9 separate boards).
- Player names are case-insensitively unique across the Hall Of Fame (`409 Conflict` if already taken).
- No `localStorage` is used, so every EXPO visitor starts with a clean session.

---

## Adding or Replacing Cards & Photos

1. Add or edit the entry in `backend/seed_data.py` (`title`, `theme`, `description`, `sort_order`).
2. Place matching image files in `frontend/public/images/<folder>/`:
   - Lecturers (`lecturers/`): `pixel-<sort_order>.png`, `real-<sort_order>.jpg`, and `card-<sort_order>.png`.
   - Locations (`locations/`): `pixel-<sort_order>.png` and `real-<sort_order>.jpg`.
   - Clubs (`clubs/`): `pixel-<sort_order>.png` and `real-<sort_order>.jpg`.
3. Restart `npm run expo` so `database.py` seeds the updated catalog. Image URLs include `?v=<file_mtime>` so updated photos bypass browser cache automatically.

Note: Never commit `.env*`, `.venv/`, `node_modules/`, `static/dist/`, or `db.sqlite3*`.
