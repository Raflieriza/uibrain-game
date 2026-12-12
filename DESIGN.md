# UIBrain Design Direction (`DESIGN.md`)

> **Design Read:** Cosmic Mythical 12-bit/16-bit pixel arcade game for Universitas Internasional Batam (UIB) Campus EXPO, tuned for a single-laptop local desktop demo (`ENERGY 3 / RHYTHM 2 / MOTION 2`).

## 1. Visual Identity & Surfaces
- **Multi-Tone Cosmic Palette:** Pair deep cobalt night blues with luminous lilac, icy sky blue, mint cyan, and arcade gold so every state has clear contrast.
- **Shader Backdrop (`CosmicBackground` & `Gradient`):** Uses the local shadcn WebGL2 `<Gradient>` scene (`colors: ["#11188a", "#ffffff", "#7df7e0", "#f4b5ff", "#ffffff", "#5e46d6", "#11188a"]`, `intensity={2}`, `grain={0.07}`) with a CSS radial fallback on `mode`, `difficulty`, `arena`, `victory`, `gallery`, and `options` screens, and directly behind `loading` and the `MainMenuScreen` right rail.
- **No Unnecessary Scrollbars:** Transitions sit inside a `1x1` stacked CSS grid (`grid-cols-1 grid-rows-1`) so entering and exiting screens overlap cleanly without triggering vertical scrollbar flicker.
- **Desktop-Only Expo Canvas:** Designed strictly for desktop laptop viewports (`1280px` to `1440px` max width). Do not add responsive mobile breakpoints (`sm:`, `md:`, `lg:`, `xl:`, `2xl:`).

## 2. CSS Design Tokens (`frontend/css/app.css`)
```css
:root {
  --px-void: #07061a;
  --px-night: #0d1042;
  --px-indigo: #16124a;
  --px-panel: #12103a;
  --px-panel-deep: #0c0a2c;
  --px-lavender: #c4b5fd;
  --px-lilac: #e8bcf5;
  --px-cyan: #5eead4;
  --px-mint: #99f6e4;
  --px-pink: #f9a8d4;
  --px-gold: #f6d365;
  --px-amber: #fbbf24;
  --px-rose: #fb7185;
  --px-ink: #f8f7fc;
  --px-muted: #d8d4f2;
  --px-dim: #9b93c9;

  --px-shadow-block: 4px 4px 0 #04031a;
  --px-shadow-block-lg: 6px 6px 0 #04031a;

  --font-arcade: 'Jersey 10', 'VT323', ui-monospace, monospace;
  --font-pixel: 'Press Start 2P', 'VT323', ui-monospace, monospace;
  --font-pixel-soft: 'VT323', 'Press Start 2P', ui-monospace, monospace;
  --font-body: 'Nunito', ui-sans-serif, system-ui, sans-serif;
}
```

## 3. Offline Typography (`frontend/public/fonts/`)
- **`Jersey 10` (`--font-arcade`):** Used across all 3D beveled arcade buttons (`OrnateButton`, `ui/button`, `.px-9slice`) to match sharp retro arcade button lettering.
- **`Press Start 2P` (`--font-pixel`):** Used for short uppercase screen titles (`OPTIONS`, `YOU WIN!`), `LOADING...`, and compact pixel tags (`KAMU`, `ASLI UIB`).
- **`VT323` (`--font-pixel-soft`):** Used for subtitles, card captions, and the difficulty quick-select bar.
- **`Nunito` (`--font-body`):** Used for Indonesian UI instructions, form labels, card descriptions, and leaderboard rows.
- **`tabular-nums` (`.font-mono-num`):** Used on countdown timers, move counters, percentages, and scores so digits remain aligned when ticking.

## 4. Real Raster Assets (`frontend/public/images/ui/`)
Design assets are imported as real PNG/JPG files with `image-rendering: pixelated` (`.pixelated`) rather than faking complex artwork with inline CSS SVGs:
- **Home Artwork & Mascot:** `home-characters.png` (split left panel) and looping `mascot-loop-test.png` inside `UIBrainEmblem`.
- **Ornate Banners (`OrnateBanner`):** `banner-gold.png`, `banner-cosmic.png`, `banner-ice.png`, `banner-lavender.png` rendered at natural aspect ratio (`object-contain`).
- **3D Arcade Buttons (`OrnateButton` & `Button`):** Pure stepped 3D pixel bevels via `.px-9slice-*` variants (`ice`, `green`, `gold`, `lavender`, `cosmic`, `rose`) paired with `Jersey 10`.
- **Loading Bar (`LoadingScreen`):** Rounded pixel shell `loading-bar-shell.png` wrapping 12 clipped glowing interior segments (`overflow-hidden` prevents highlight bleed at the rounded ends) with no percentage counter.
- **Mode Selectors (`HexModeCard`):** `mode-selector-dosen.png`, `mode-selector-fasilitas.png`, `mode-selector-organisasi.png`.
- **Card Backs (`MemoryCard`):** Theme crests `card-back-dosen.png`, `card-back-fasilitas.png`, `card-back-organisasi.png`.
- **Match Reveal (`MatchRevealOverlay`):** Rotating 8-bit sunburst `match-glow-rays.png` behind a multi-axis impact shake on the merged card, which turns white and bursts immediately into side-by-side Pixel Art and Real UIB Photo (`imageReal`) cards.

## 5. Audio (`frontend/public/audio/` & `frontend/src/utils/sound.ts`)
- Background music loops `bgm-menu.mp3` across menus/gallery/victory and switches cleanly to `bgm-game.mp3` during active gameplay (`arena`).
- Sound effects play `click.mp3` and procedural Web Audio cues scaled by real-time `AudioSettings` (`bgmVolume`, `sfxVolume`, `muted`).

## 6. Design Decisions
- **Why multi-tone cosmic dark canvas:** High contrast makes 3D cards, real campus photos, and gold/cyan HUD indicators pop under bright EXPO lighting.
- **Why 1-laptop desktop sizing:** Visitors queue to play on a single demo station, so eliminating responsive CSS keeps layouts predictable without cramped mobile stacking.
- **Why raster PNG frames & offline fonts:** Guarantees identical rendering offline during an EXPO demo without network font fallbacks or brittle CSS-drawn decorations.
