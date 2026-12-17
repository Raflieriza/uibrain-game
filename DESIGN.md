# UIBrain Design Direction (`DESIGN.md`)

> **Design Read:** Cosmic Mythical 12-bit/16-bit pixel arcade game for Universitas Internasional Batam (UIB) Campus EXPO, tuned for mobile phones, tablets, and desktop viewports (`ENERGY 3 / RHYTHM 2 / MOTION 2`).

## 1. Visual Identity & Surfaces

- **Multi-Tone Cosmic Palette:** Pair deep cobalt night blues with luminous lilac, icy sky blue, mint cyan, and arcade gold so every state has clear contrast.
- **Shader Backdrop (`GradientBackground` & `Gradient`):** Uses the local shadcn WebGL2 `<Gradient>` scene (`colors: ["#2c34c8", "#ffffff", "#7df7e0", "#f4b5ff", "#ffffff", "#745be8", "#2c34c8"]`, `intensity={2}`, `grain={0.06}`) brightly across the Main Menu and every gameplay/utility screen.
- **No Unnecessary Scrollbars:** Transitions sit inside `RouteLayer` locked to a `1x1` stacked CSS grid (`grid-cols-1 grid-rows-1`) with `html, body { height: 100%; overflow: hidden; }` so entering and exiting screens overlap cleanly without triggering window scrollbar flicker.
- **Responsive Multi-Device Canvas:** Designed cleanly across mobile phones (`360px` to `639px` stacked reflows), tablets (`640px` to `1023px` intermediate grids), and desktop viewports (`1024px` to `1920x1080` full split/multi-column layouts) with zero horizontal overflow and `44x44px` minimum touch targets.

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

  --font-arcade: "Jersey 10", "VT323", ui-monospace, monospace;
  --font-pixel: "Press Start 2P", "VT323", ui-monospace, monospace;
  --font-pixel-soft: "VT323", "Press Start 2P", ui-monospace, monospace;
  --font-body: "Nunito", ui-sans-serif, system-ui, sans-serif;
}
```

## 3. Offline Typography (`frontend/public/fonts/`)

- **`Jersey 10` (`--font-arcade`):** Used across all 3D beveled arcade buttons (`GameButton`, `.px-bevel`) to match sharp retro arcade button lettering.
- **`Press Start 2P` (`--font-pixel`):** Used for short uppercase screen titles (`OPTIONS`, `YOU WIN!`), `LOADING...`, and compact pixel tags (`YOU`).
- **`VT323` (`--font-pixel-soft`):** Used for subtitles, card captions, and board preview counters.
- **`Nunito` (`--font-body`):** Used for English UI instructions, form labels, card descriptions, and leaderboard rows.
- **`tabular-nums` (`.font-mono-num`):** Used on countdown timers, move counters, percentages, and scores so digits remain aligned when ticking.

## 4. Real Raster Assets (`frontend/public/images/ui/`)

Design assets are imported as real PNG/JPG files with `image-rendering: pixelated` (`.pixelated`) rather than faking complex artwork with inline CSS SVGs:

- **Home Artwork & Mascot:** `home-characters.png` on the bright Main Menu sky separated by a vertical border divider, paired with transparent chroma-keyed looping `mascot-loop.webp` inside `MascotEmblem`.
- **Difficulty, Win & Game Over Art:** Enlarged `difficulty-characters.png` sitting closely above the looping curved slider; fullscreen dark/blurred Game Over (`game-over-witch.png`, `game-over-demon.png`, `game-over-elf.png`) and You Win (`you-win-top-left.png`, `you-win-bottom-left.png`, `you-win-top-right.png`, `you-win-bottom-right.png`) overlays framing central display typography.
- **Banner & Button UI (`RibbonBanner`, `GameButton`):** Crystal-free ornate pixel ribbon (`banner-ice.png`) and 3D pixel bevel buttons using **Tosca Teal (`#7ee0d2`)** as the default primary theme alongside Periwinkle Blue (`#94a8f3`), Soft Lavender (`#b893ea`), and Soft Rose (`#ea90a6`).
- **Loading Bar (`LoadingScreen`):** Smooth rounded pixel capsule `loading-bar-shell.png` wrapping 12 clipped glowing interior segments with zero percentage counter.
- **Mode Portals (`ModePortalCard`):** Ornate window art cards (`window-lecturers.png`, `window-locations.png`, `window-clubs.png`) free of rectangular backdrop shadows, with engraved non-button mode titles (`Lecturers`, `Locations`, `UKM`).
- **Card Backs & In-Game Card Fronts (`MemoryCard`):** Theme crests (`card-back-lecturers.png`, `card-back-locations.png`, `card-back-clubs.png`), with custom playing-card fronts (`lecturers/card-*.png`) on `LECTURER` matches.
- **Match Reveal (`MatchRevealModal`):** Rotating 8-bit sunburst `match-glow-rays.png` behind a multi-axis impact shake on the merged card, bursting immediately into side-by-side Pixel Art and real photo (`imageReal`) cards under a `"MATCHED!"` banner.

## 5. Audio (`frontend/public/audio/` & `frontend/src/utils/sound.ts`)

- Background music loops `bgm-menu.mp3` across menus/gallery/victory and switches cleanly to `bgm-game.mp3` during active gameplay (`arena`).
- Sound effects play `click.mp3` and procedural Web Audio cues scaled by real-time `AudioSettings` (`bgmVolume`, `sfxVolume`, `muted`).

## 6. Design Decisions

- **Why multi-tone cosmic dark canvas:** High contrast makes 3D cards, real campus photos, and gold/cyan HUD indicators pop under bright EXPO lighting.
- **Why responsive phone-to-desktop reflows:** Visitors can test UIBrain on a booth laptop or scan/open it on their phones, so explicit mobile, tablet, and desktop layouts keep cards, modals, and buttons crisp without cramped shrinking.
- **Why raster PNG frames & offline fonts:** Guarantees identical rendering offline during an EXPO demo without network font fallbacks or brittle CSS-drawn decorations.
