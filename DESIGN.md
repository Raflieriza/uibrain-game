# UIBrain Design Direction (`DESIGN.md`)

> **Design Read:** Reading this as an interactive **Cosmic Mythical** campus memory-match pixel game for Universitas Internasional Batam EXPO visitors, anchored directly to Figma Frames 7 to 12 and the 4 ornate mythical banner frames, dial `ENERGY 3 / RHYTHM 2 / MOTION 2`.

## 1. Visual Identity: Cosmic Mythical (Multi-Tone Palette from Figma)
- Never flatten the UI into a single monotone dark purple. Combine the full Cosmic Mythical Figma swatch range so every surface has distinct mythical depth:
  - **Royal Night Navy & Cobalt:** `#081063`, `#1a2cb0`, `#151454` (deep cosmos & starry anchors)
  - **Luminous Lilac & Lavender:** `#e8bcf5`, `#c4b5fd`, `#7c5cff` (aurora glow, timer bars, secondary panels)
  - **Periwinkle & Icy Sky:** `#b5cff9`, `#93c5fd` (icy ornate menu buttons & highlights)
  - **Emerald Mint Crystal:** `#19cfa8`, `#5eead4`, `#d2ecc4` (hexagonal mode crystals, time telemetry, matched cards)
  - **Mythical Gold & Bronze:** `#f6d365`, `#d4a359`, `#fde68a` (victory banners, #1 podium, score highlights, hard mode)
- **Banner UI vs Button UI:**
  - Ornate raster PNG banners (`frame-gold.png`, `frame-cosmic.png`, `frame-lavender-gold.png`) are rendered via `OrnateBanner` at their locked natural aspect ratio (`object-contain`), never stretched across wide forms.
  - Main Menu buttons (`START`, `OPTIONS`, `GALLERY`) use the natural-ratio `frame-ice.png` asset (`~260x72px`), while full-width/variable buttons (`SIMPAN SKOR`, `MULAI ARENA`, `LANJUTKAN`) use scalable mythical beveled `OrnateButton`s so zero warping ever occurs.

## 1. Visual Identity & Liveliness Dials
- **Dial ENERGY 3 (Bold):** Full-screen tactile game surfaces with bespoke ornate corner filigree, faceted hexagonal mode crystals, and a curved arc difficulty selector.
- **Dial RHYTHM 2 (Balanced with deliberate breaks):** Asymmetric split title screen (illustrated campus card table left, midnight command rail right), followed by focused single-task game stages (centered loader, three-column hex crystal stage, curved arc stage, symmetric card arena, two-column victory podium).
- **Dial MOTION 2 (Choreographed transitions & interaction physics):** Smooth screen transitions, staggered 3D card deal into grid positions, spring 3D card flip (`rotateY`), and responsive slider drag. Perpetual infinite bounce/pulse loops are disabled; resting elements stay calm until interacted with.

## 2. Color Tokens (3 Core Colors + 1 Accent + Neutrals)
```css
:root {
  /* Core 1: Midnight Indigo (Canvas & Matte Surfaces) */
  --uib-bg-canvas: #130b2e;
  --uib-bg-surface: #1b1242;
  --uib-bg-elevated: #241954;
  --uib-bg-rail: #160e3a;

  /* Core 2: Celestial Violet (Frames, Progress Bars, Trim) */
  --uib-violet-border: #6f59c9;
  --uib-violet-bar: #5335cf;
  --uib-violet-trim: #c4b5fd;

  /* Core 3: Mint Teal (Hexagonal Crystals & Matched Card Confirmation) */
  --uib-mint-deep: #134e4a;
  --uib-mint-fill: #2dd4bf;
  --uib-mint-light: #ccfbf1;

  /* Deliberate Accent: Ornate Fantasy Gold (Focal Crests, #1 Rank, Primary Action) */
  --uib-gold: #f4c869;
  --uib-gold-soft: #fde68a;

  /* Neutrals */
  --uib-text-primary: #f8f7fc;
  --uib-text-secondary: #c9c3e6;
  --uib-ink-dark: #120b2e;
}
```

## 3. Typography
- **Display Titles (`'Press Start 2P'`):** Used strictly for short arcade screen headers (`SELECT MODE`, `DIFFICULTY LEVEL`, `YOU WIN!`, `GALLERY UIB`, `OPTIONS`) to match the pixel-art UIBrain mascot.
- **UI & Reading Copy (`'Plus Jakarta Sans'`):** Used for all Indonesian instructions, card names, form labels, buttons, and leaderboard entries for comfortable mobile scanning.
- **Numeric Telemetry (`'Space Mono'` with `tabular-nums`):** Used exclusively for countdown timers, step counters, and scores so digits never jitter horizontally.

## 4. Surface, Radius, & Effect Caps
- **Matte Surfaces:** Panels and cards sit solid on `#1B1242` or `#241954` with crisp borders and SVG corner ornaments. Glassmorphism (`backdrop-blur-sm`) is restricted solely to full-screen modal overlays (Pause, Card Detail).
- **Radius Hierarchy:** `8px` (`rounded-lg`) for ornate panels/banners, `12px` (`rounded-xl`) for memory cards and form inputs, `9999px` (`rounded-full`) reserved exclusively for Figma's purple Loading/Timer capsule bar (Frames 8 and 11) and the two circular bottom-right Arena utility buttons (Frame 11).
- **Glow Focus Cap:** Glow is reserved solely as a state accent on the active focal element (selected hex crystal, active difficulty diamond thumb, matched card pair, victory crest).

## 5. Mandatory Decision Reasons (R-31)
- **Why this color palette:** Midnight Indigo (`#130B2E`), Celestial Violet (`#7C5CFF`), Mint Teal (`#2DD4BF`), and Ornate Gold (`#F4C869`) directly implement the Figma mockup frames and ornate banner references while maintaining WCAG AA contrast.
- **Why dark mode:** A dark cosmic night canvas matches Figma Frames 7 to 12 and makes the illuminated memory cards, cyan mode crystals, and pink pixel mascot pop under bright EXPO hall lighting without eye strain.
- **Why this layout:** An asymmetric split title screen highlights the campus game scene alongside the command rail, while gameplay stages remove chrome so touch players can focus on the cards and timer.
- **Why this typography:** Pixel display headers echo the pixel-art brain mascot, while geometric sans-serif body text keeps Indonesian campus descriptions legible on small smartphone screens.
- **Why this spacing:** Generous padding (`20px` to `32px`) and minimum `44px` interactive controls prevent mis-taps by visitors playing on phones over local Wi-Fi.
- **Why use cards & bespoke SVG emblems:** Memory matching is inherently card-based, and custom geometric SVG emblems for Dosen, Fasilitas, and UKM/HMPS distinguish categories without relying on generic stock icon styles.
