# UIBrain • Cosmic Memory Match (Universitas Internasional Batam)

> **Game Edukasi Pengenalan Kampus UIB (Offline-First EXPO Edition)**  
> Dibangun dengan **Python + Django + SQLite + Inertia.js (`inertia-django`) + React 19 + Vite + Tailwind CSS v4 + Framer Motion** (GPU-Accelerated CSS 3D Transforms, tanpa Three.js).

---

## Arsitektur Singkat (Mudah Dijelaskan Saat EXPO)

```text
[Browser HP / Laptop Pengunjung]
        │  (Wi-Fi / Hotspot Lokal: http://<IP-LAPTOP>:8000)
        ▼
[Django + SQLite (db.sqlite3)]
  ├── models.py   -> Tabel CampusCard (30 kartu) & LeaderboardScore
  ├── services.py -> Seed data kartu & hitung skor otomatis
  ├── views.py    -> Render React via Inertia (`render(request, "Game/Index", props)`)
  │                  & simpan skor via `router.post('/scores/', ...)`
  └── urls.py     -> Route `/`, `/scores/`, dan `/images/...` (100% lokal)
        │
        ▼  (Inertia.js Bridge tanpa REST API terpisah)
[React + Tailwind CSS + Framer Motion]
  ├── Screen 1: Main Menu (Split layout + START / OPTIONS / GALLERY)
  ├── Screen 2: Loading Screen (Maskot UIBrain + progress bar ungu)
  ├── Screen 3: Select Mode (3 Kartu Heksagonal: Dosen, Fasilitas, UKM & HMPS)
  ├── Screen 4: Difficulty Level (Curved Arc SVG Slider: Easy 2x3, Medium 3x4, Hard 4x4)
  ├── Screen 5: Game Arena (Timer kapsul + kartu 3D flip + auto-close 1 detik jika salah)
  ├── Screen 6: Victory ("YOU WIN!" + form simpan skor + Top 5 Leaderboard SQLite)
  └── Screen 7: Gallery & Options (Koleksi kartu terbuka, volume BGM/SFX, Nama & NPM)
```

---

## Cara Menjalankan Saat EXPO (Offline Wi-Fi / Hotspot Lokal)

1. **Pastikan build frontend terbaru sudah dibuat** (hanya perlu dilakukan sekali atau setiap selesai edit React):
   ```powershell
   npm run build
   ```
2. **Jalankan migrasi database SQLite** (jika belum):
   ```powershell
   .venv\Scripts\python manage.py migrate
   ```
3. **Nyalakan server Django agar bisa diakses perangkat lain lewat Wi-Fi/Hotspot**:
   ```powershell
   npm run expo
   ```
   *(Perintah ini menjalankan `.venv\Scripts\python manage.py runserver 0.0.0.0:8000`)*
4. **Cek IP Laptop** (misalnya dengan `ipconfig` di Windows, contoh `192.168.43.10`), lalu pengunjung EXPO cukup membuka browser HP dan mengakses:
   ```text
   http://192.168.43.10:8000
   ```

### Mode Development (Hot Reload)
Jika sedang mengedit kode frontend React:
```powershell
npm run start
```
Lalu buka `http://127.0.0.1:8000`.

---

## Mengganti Gambar Kartu dengan Foto Asli UIB
Seluruh aset gambar tersimpan offline di `frontend/public/images/`:
- `frontend/public/images/ui/mascot.png` (Maskot UIBrain)
- `frontend/public/images/dosen/`
- `frontend/public/images/fasilitas/`
- `frontend/public/images/ukm/`

Anda dapat menaruh foto asli (`.jpg`/`.png`) di folder kategori tersebut lalu memperbarui path `image_real` melalui Django Admin (`/admin/`) atau di `apps/game/services.py`.
