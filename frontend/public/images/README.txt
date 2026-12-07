========================================================================
PANDUAN ASET GAMBAR LOKAL UIBRAIN (OFFLINE-FIRST EXPO)
========================================================================

Folder ini menyimpan seluruh gambar lokal agar game berjalan 100% tanpa internet:
- ui/        -> Maskot UIBrain (mascot.png) & elemen antarmuka
- dosen/     -> Gambar kartu kategori Dosen UIB (dosen-1.svg s/d dosen-10.svg)
- fasilitas/ -> Gambar kartu kategori Fasilitas & Gedung UIB (fasilitas-1.svg s/d fasilitas-10.svg)
- ukm/       -> Gambar kartu kategori UKM & HMPS UIB (ukm-1.svg s/d ukm-10.svg)

CARA MENGGANTI DENGAN FOTO ASLI SAAT EXPO:
1. Taruh foto asli (.jpg / .png / .webp) di folder kategori masing-masing,
   misalnya: frontend/public/images/dosen/pak-hendra.jpg
2. Masuk ke Django Admin (/admin/) -> Kartu Observatorium UIB -> ubah field
   "image_real" menjadi: /images/dosen/pak-hendra.jpg
   (atau ubah langsung di apps/game/services.py lalu sinkronkan).
========================================================================
