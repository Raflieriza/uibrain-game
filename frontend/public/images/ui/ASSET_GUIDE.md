# UIBrain Studio Asset Pipeline (`frontend/public/images/ui/`)

Sesuai best practice industri game web, **aset visual berornamen didesain lebih dulu di Figma/Photoshop/Aseprite, diekspor sebagai file transparan (PNG/SVG/WebP), lalu diimpor ke React** melalui `<img src="/images/ui/..." />`. Kode React/CSS hanya menangani layout responsif, animasi 3D flip, fisika slider, dan logika game.

| File Aset | Fungsi di Game | Status | Cara Ganti dengan Ekspor Figma Final |
|---|---|---|---|
| `mascot.png` | Maskot otak kosmik transparan | Aset asli Anda (711x711 RGBA) | Sudah final |
| `hero-campus.jpg` | Ilustrasi penuh Main Menu (Frame 7) | Aset ilustrasi pixel-art 16-bit | Timpa file jika punya ilustrasi baru |
| `frame-ice.png` | Tombol `START`, `OPTIONS`, `GALLERY` | Aset asli Anda (transparan) | Sudah final |
| `frame-gold.png` | Banner `YOU WIN!` | Aset asli Anda (transparan) | Sudah final |
| `frame-cosmic.png` | Banner `PASANGAN COCOK!` | Aset asli Anda (transparan) | Sudah final |
| `frame-lavender-gold.png` | Banner kosmik-emas cadangan | Aset asli Anda (transparan) | Sudah final |
| `card-back.svg` | Sisi belakang kartu memori | Aset file terpisah (240x320) | Ekspor PNG/SVG dari Figma & timpa |
| `hex-crystal-dosen.svg` | Bingkai kristal Mode Dosen | Aset file terpisah (240x390) | Ekspor PNG/SVG dari Figma & timpa |
| `hex-crystal-fasilitas.svg` | Bingkai kristal Mode Fasilitas | Aset file terpisah (240x390) | Ekspor PNG/SVG dari Figma & timpa |
| `hex-crystal-ukm.svg` | Bingkai kristal Mode UKM & HMPS | Aset file terpisah (240x390) | Ekspor PNG/SVG dari Figma & timpa |
