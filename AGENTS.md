# UIBrain Agent Instructions (`AGENTS.md`)

Follow these rules whenever modifying code, assets, or docs in this repository.

## 1. Required Reading & Workflow

- Read `PRODUCT.md` to understand routes, game rules, and API contracts before changing behavior.
- For any UI, styling, user-facing copy, or code comment task, read `DESIGN.md` for visual direction and apply the **antislop** rules as your quality filter.
- When editing code comments specifically, follow **antislop-code**: strip decorative `====` banners, em dashes, step-by-step narration, and comments that restate the next line; keep only short sentence-case comments explaining non-obvious intent, constraints, or edge cases.

## 2. Hard Invariants (Do Not Break)

1. **Responsive Phone, Tablet & Desktop EXPO Layout:** UIBrain supports mobile phones (`360px+`), tablets (`768px+`), and desktop EXPO laptops (`1024px+` up to `1920x1080`) with zero horizontal overflow (`overflow-x-clip`), `44x44px` minimum interactive targets, and distinct reflows across breakpoints (`sm:`, `md:`, `lg:`, `xl:`). Keep the `1x1` stacked grid wrapper in `frontend/src/App.tsx` so screen transitions never flash vertical scrollbars.
2. **No `localStorage` or Player Profile Settings:** Expo visitors rotate continuously on one machine. Never persist player names, student IDs, or settings in `localStorage`, and never re-add player identity forms to `OptionsScreen.tsx` / `SettingsPanel.tsx`.
3. **Strict Leaderboard Isolation & Unique Names:** Leaderboards must never mix themes (`LECTURER`, `LOCATION`, `CLUB`) or difficulties (`EASY`, `MEDIUM`, `HARD`). Always read/update `boards["THEME:DIFFICULTY"]`. Keep case-insensitive unique name enforcement (`409 Conflict` in `backend/main.py` / `is_player_name_taken` in `backend/database.py`).
4. **Server-Side Scoring Only:** Never accept client-submitted `scorePoints`. All final scores must be computed inside `backend/database.py` (`calculate_score`).
5. **No Visible `"SQLite"` Strings in UI:** Refer to leaderboard persistence naturally as UIBrain / Hall of Fame without mentioning database engine names to players.
6. **In-Game Settings & Timer Pause:** Opening Settings during gameplay (`GameArenaScreen.tsx`) must open in-place without unmounting the board and must keep `isTimerPaused = true` while open. Keep the `Seamless Match Mode` (`skipMatchReveal`) toggle synced between Menu Options and In-Game Settings.
7. **Beginner-Friendly Python (`backend/`):** Keep FastAPI + parameterized `sqlite3` (`?` placeholders) simple, readable, well-typed, and free of ORMs or unnecessary abstractions. Maintain concise docstrings on backend functions.
8. **Real Assets & Offline Fonts:** Serve artwork from `frontend/public/images/` and fonts from `frontend/public/fonts/`. Never install runtime external CDN dependencies or push unused files.
9. **Git Hygiene:** Never commit `.env`, `.venv/`, `node_modules/`, `static/dist/`, or `db.sqlite3*` (`db.sqlite3-wal`, `db.sqlite3-shm`). Clean up any temporary test rows inserted into `db.sqlite3` during testing.

## 3. Verification Checklist Before Committing

In Windows PowerShell (`;`, never `&&`):

1. `.venv\Scripts\python -m py_compile backend\database.py backend\main.py backend\seed_data.py`
2. `npm run typecheck; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }; npm run build`
3. If `backend/` changed, restart `npm run expo` and verify `GET /health`, `GET /api/game-data`, and `POST /api/scores` (including `409 Conflict` on duplicate names), then delete any test DB records.
