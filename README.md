# UIBrain - Cosmic Memory Match (Universitas Internasional Batam)

> **Game Edukasi Pengenalan Kampus UIB (Local Laptop EXPO Demo)**  
> Dibangun dengan **Python + FastAPI + SQLite + React 19 + Vite + Tailwind CSS v4 + shadcn/ui + Framer Motion**.

---

## Arsitektur Singkat

```text
[Browser Laptop Demo: http://127.0.0.1:8000]
        |
        v
[FastAPI + SQLite (db.sqlite3)]
  ├── backend/main.py      -> API /api/game-data, /api/scores, validasi Pydantic, static SPA
  ├── backend/database.py  -> Query SQLite berparameter (?) & hitung skor di server
  └── backend/seed_data.py -> Data awal 30 kartu kampus UIB & contoh leaderboard
        |
        v  (REST JSON via fetch)
[React + Vite + Tailwind CSS + Framer Motion (Desktop Layout)]
  ├── Main Menu & Loading Screen (Gradient + Maskot UIBrain + shadcn/ui)
  ├── Select Mode (Dosen, Fasilitas, UKM & HMPS)
  ├── Difficulty Level (Easy 2x3, Medium 3x4, Hard 4x4)
  ├── Game Arena (Kartu 3D flip + perbandingan Pixel Art & Foto Asli UIB)
  └── Victory, Gallery & Options (Leaderboard per kategori, kontrol audio, mode seamless)
```

---

## Cara Menjalankan

### 1. Install Dependensi (Sekali Saja)
```powershell
.venv\Scripts\pip install -r requirements.txt
npm install
```

### 2. Mode EXPO Demo (1 Server Lokal)
```powershell
npm run build
npm run expo
```
Buka `http://127.0.0.1:8000` di browser laptop demo (dokumentasi API ada di `http://127.0.0.1:8000/docs`).

### 3. Mode Development (Hot Reload Vite + FastAPI)
```powershell
npm run start
```
Buka `http://127.0.0.1:5173`.
