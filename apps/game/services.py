"""
Service layer for UIBrain • Celestial Observatory Memory Match.
Manages seeding of 30 UIB cards across 3 themes (DOSEN, FASILITAS, ORGANISASI)
and leaderboard persistence with theme & difficulty filtering.
"""
from typing import Any
from django.db import transaction
from .models import CampusCard, LeaderboardScore

DEFAULT_UIB_CARDS: list[dict[str, Any]] = [
    # =========================================================================
    # TEMA 1: DOSEN & AKADEMISI UIB (10 Kartu)
    # =========================================================================
    {
        "title": "DR. HENDRA, M.KOM.",
        "theme": "DOSEN",
        "category_label": "DOSEN TEKNIK INFORMATIKA",
        "constellation_code": "ORI-01",
        "subtitle": "ALGORITMA & ARSITEKTUR PERANGKAT LUNAK",
        "description": "Dosen senior pembimbing struktur data, kompleksitas algoritma, dan rekayasa sistem berskala besar.",
        "accent_color": "#e5c07b",
        "sky_color_top": "#0c1229",
        "sky_color_bottom": "#1e2c54",
        "pixel_art_key": "dosen_glasses_blue",
        "sort_order": 1,
    },
    {
        "title": "RATNA SARI, M.T.",
        "theme": "DOSEN",
        "category_label": "DOSEN SISTEM INFORMASI",
        "constellation_code": "LYR-02",
        "subtitle": "ARSITEKTUR BASIS DATA & INTERAKSI MANUSIA",
        "description": "Pengajar ahli perancangan basis data relasional dan desain antarmuka berpusat pada pengguna.",
        "accent_color": "#d9735b",
        "sky_color_top": "#1c1026",
        "sky_color_bottom": "#3b1f47",
        "pixel_art_key": "dosen_female_rose",
        "sort_order": 2,
    },
    {
        "title": "IR. BUDI HARTONO",
        "theme": "DOSEN",
        "category_label": "DOSEN KEAMANAN JARINGAN",
        "constellation_code": "CYG-03",
        "subtitle": "INFRASTRUKTUR CLOUD & KEAMANAN SIBER",
        "description": "Praktisi senior jaringan komputer, kriptografi, dan manajemen server terdistribusi di Lab UIB.",
        "accent_color": "#68b0ab",
        "sky_color_top": "#0a1c24",
        "sky_color_bottom": "#173b47",
        "pixel_art_key": "dosen_beard_gold",
        "sort_order": 3,
    },
    {
        "title": "DEWI ANGGRAINI, M.KOM.",
        "theme": "DOSEN",
        "category_label": "DOSEN DATA SCIENCE & AI",
        "constellation_code": "CAS-04",
        "subtitle": "PEMBELAJARAN MESIN & ANALITIKA DATA",
        "description": "Peneliti aktif bidang kecerdasan buatan, pemrosesan bahasa alami, dan penggalian data.",
        "accent_color": "#c996cc",
        "sky_color_top": "#17112b",
        "sky_color_bottom": "#2e2252",
        "pixel_art_key": "dosen_female_hijab",
        "sort_order": 4,
    },
    {
        "title": "PROF. EKO PRASETYO",
        "theme": "DOSEN",
        "category_label": "GURU BESAR ILMU KOMPUTER",
        "constellation_code": "LEO-05",
        "subtitle": "METODOLOGI RISET & SISTEM CERDAS",
        "description": "Akademisi senior yang membimbing publikasi ilmiah internasional dan proyek tugas akhir mahasiswa.",
        "accent_color": "#e5c07b",
        "sky_color_top": "#1a150e",
        "sky_color_bottom": "#382c1e",
        "pixel_art_key": "dosen_prof_grey",
        "sort_order": 5,
    },
    {
        "title": "HENDRI WIJAYA, M.MSI.",
        "theme": "DOSEN",
        "category_label": "DOSEN FULL-STACK WEB",
        "constellation_code": "AND-06",
        "subtitle": "REKAYASA WEB MODERN & FRAMEWORK",
        "description": "Mentor favorit praktikum pemrograman web dinamis, arsitektur API, dan pengembangan aplikasi modern.",
        "accent_color": "#7aa2f7",
        "sky_color_top": "#0d152b",
        "sky_color_bottom": "#1b2c57",
        "pixel_art_key": "dosen_young_tie",
        "sort_order": 6,
    },
    {
        "title": "NADIA PUTRI, S.T., M.T.",
        "theme": "DOSEN",
        "category_label": "DOSEN ENTERPRISE SYSTEM",
        "constellation_code": "VIR-07",
        "subtitle": "PROSES BISNIS & SISTEM ERP",
        "description": "Membimbing integrasi sistem informasi korporat, tata kelola IT, dan transformasi digital.",
        "accent_color": "#e0af68",
        "sky_color_top": "#1c1412",
        "sky_color_bottom": "#3b2822",
        "pixel_art_key": "dosen_female_glasses",
        "sort_order": 7,
    },
    {
        "title": "DR. ARIF RAHMAN",
        "theme": "DOSEN",
        "category_label": "DOSEN KOMPUTASI GRAFIS",
        "constellation_code": "TAU-08",
        "subtitle": "VISUALISASI 3D & PENGEMBANGAN GAME",
        "description": "Pengajar komputer grafik, geometri 3D, dan fisika simulasi interaktif di Fakultas Ilmu Komputer.",
        "accent_color": "#73daca",
        "sky_color_top": "#0b1c1f",
        "sky_color_bottom": "#16383d",
        "pixel_art_key": "dosen_bowtie",
        "sort_order": 8,
    },
    {
        "title": "MAYA KUSUMA, M.KOM.",
        "theme": "DOSEN",
        "category_label": "DOSEN AUDIT & TATA KELOLA",
        "constellation_code": "GEM-09",
        "subtitle": "AUDIT SISTEM & MANAJEMEN PROYEK TI",
        "description": "Ahli penjaminan mutu perangkat lunak, manajemen risiko TI, dan standar COBIT/ISO.",
        "accent_color": "#f7768e",
        "sky_color_top": "#211018",
        "sky_color_bottom": "#421f30",
        "pixel_art_key": "dosen_female_blazer",
        "sort_order": 9,
    },
    {
        "title": "RIZKY PRATAMA, M.T.",
        "theme": "DOSEN",
        "category_label": "DOSEN IOT & EMBEDDED",
        "constellation_code": "AQR-10",
        "subtitle": "INTERNET OF THINGS & MIKROKONTROLER",
        "description": "Pembimbing laboratorium perangkat keras, sensor cerdas, dan otomasi sistem tertanam.",
        "accent_color": "#9ece6a",
        "sky_color_top": "#111c12",
        "sky_color_bottom": "#223824",
        "pixel_art_key": "dosen_vest_green",
        "sort_order": 10,
    },

    # =========================================================================
    # TEMA 2: FASILITAS & LOKASI KAMPUS UIB (10 Kartu)
    # =========================================================================
    {
        "title": "GEDUNG UTAMA REKTORAT",
        "theme": "FASILITAS",
        "category_label": "LANDMARK UTAMA UIB",
        "constellation_code": "SOL-01",
        "subtitle": "PUSAT ADMINISTRASI & AKADEMIK BALOI",
        "description": "Bangunan ikonik pusat rektorat, layanan akademik, dan ruang perkuliahan utama Universitas Internasional Batam.",
        "accent_color": "#e5c07b",
        "sky_color_top": "#0c1229",
        "sky_color_bottom": "#1e2c54",
        "pixel_art_key": "gedung_utama",
        "sort_order": 1,
    },
    {
        "title": "LAB KOMPUTER B201",
        "theme": "FASILITAS",
        "category_label": "FASILITAS PRAKTIKUM",
        "constellation_code": "TEC-02",
        "subtitle": "HIGH-SPEC WORKSTATION LABORATORY",
        "description": "Laboratorium komputer berkecepatan tinggi tempat mahasiswa mempraktikkan koding, jaringan, dan grafik 3D.",
        "accent_color": "#68b0ab",
        "sky_color_top": "#0a1c24",
        "sky_color_bottom": "#173b47",
        "pixel_art_key": "lab_komputer",
        "sort_order": 2,
    },
    {
        "title": "PERPUSTAKAAN DIGITAL",
        "theme": "FASILITAS",
        "category_label": "PUSAT LITERASI UIB",
        "constellation_code": "LIB-03",
        "subtitle": "UIB LIBRARY & KNOWLEDGE OBSERVATORY",
        "description": "Ruang koleksi ribuan buku, akses jurnal global, dan area baca tenang dengan atmosfer akademik.",
        "accent_color": "#e0af68",
        "sky_color_top": "#1c150e",
        "sky_color_bottom": "#3b2c1d",
        "pixel_art_key": "perpustakaan",
        "sort_order": 3,
    },
    {
        "title": "UIB SPORT HALL",
        "theme": "FASILITAS",
        "category_label": "GELANGGANG OLAHRAGA",
        "constellation_code": "ATH-04",
        "subtitle": "INDOOR ARENA & TURNAMEN KAMPUS",
        "description": "Gedung olahraga tertutup berstandar kompetisi untuk basket, voli, bulu tangkis, dan kegiatan akbar mahasiswa.",
        "accent_color": "#d9735b",
        "sky_color_top": "#1f1114",
        "sky_color_bottom": "#3d2228",
        "pixel_art_key": "sport_hall",
        "sort_order": 4,
    },
    {
        "title": "AUDITORIUM GEDUNG B",
        "theme": "FASILITAS",
        "category_label": "AULA KONFERENSI",
        "constellation_code": "AUD-05",
        "subtitle": "SEMINAR NASIONAL & SIMPOSIUM ILMIAH",
        "description": "Ruang auditorium megah dengan tata suara akustik untuk kuliah umum, konferensi internasional, dan pentas seni.",
        "accent_color": "#c996cc",
        "sky_color_top": "#17112b",
        "sky_color_bottom": "#2e2252",
        "pixel_art_key": "auditorium",
        "sort_order": 5,
    },
    {
        "title": "FOOD COURT KAMPUS",
        "theme": "FASILITAS",
        "category_label": "ZONA KULINER UIB",
        "constellation_code": "CAF-06",
        "subtitle": "KANTIN UTAMA & TITIK KUMPUL",
        "description": "Surga kuliner mahasiswa di sela jam kuliah dengan beragam hidangan nusantara dan minuman segar.",
        "accent_color": "#e0af68",
        "sky_color_top": "#1f1510",
        "sky_color_bottom": "#402b1f",
        "pixel_art_key": "food_court",
        "sort_order": 6,
    },
    {
        "title": "INNOVATION LOUNGE",
        "theme": "FASILITAS",
        "category_label": "RUANG KOLABORASI",
        "constellation_code": "HUB-07",
        "subtitle": "CO-WORKING SPACE & INKUBATOR STARTUP",
        "description": "Area diskusi kreatif mahasiswa untuk merancang proyek kelompok, riset inovasi, dan persiapan kompetisi.",
        "accent_color": "#7aa2f7",
        "sky_color_top": "#0d152b",
        "sky_color_bottom": "#1b2c57",
        "pixel_art_key": "innovation_lounge",
        "sort_order": 7,
    },
    {
        "title": "PLAZA & TAMAN KAMPUS",
        "theme": "FASILITAS",
        "category_label": "RUANG TERBUKA HIJAU",
        "constellation_code": "zen-08",
        "subtitle": "TAMAN ASRI & KORIDOR PEDESTRIAN UIB",
        "description": "Area taman hijau beratap langit terbuka yang sejuk untuk bersantai sore dan mengamati bintang dari kampus.",
        "accent_color": "#9ece6a",
        "sky_color_top": "#0f1c14",
        "sky_color_bottom": "#1f3828",
        "pixel_art_key": "taman_kampus",
        "sort_order": 8,
    },
    {
        "title": "UIB FITNESS CENTER",
        "theme": "FASILITAS",
        "category_label": "FASILITAS KEBUGARAN",
        "constellation_code": "GYM-09",
        "subtitle": "PUSAT KEBUGARAN SIVITAS AKADEMIKA",
        "description": "Ruang latihan kebugaran modern lengkap dengan peralatan kardio dan beban bagi mahasiswa serta staf UIB.",
        "accent_color": "#73daca",
        "sky_color_top": "#0b1c1f",
        "sky_color_bottom": "#16383d",
        "pixel_art_key": "fitness_center",
        "sort_order": 9,
    },
    {
        "title": "KLINIK PRATAMA UIB",
        "theme": "FASILITAS",
        "category_label": "LAYANAN KESEHATAN",
        "constellation_code": "MED-10",
        "subtitle": "PUSAT KESEHATAN & MEDIS KAMPUS",
        "description": "Fasilitas pelayanan kesehatan terpadu di lingkungan kampus yang siap melayani sivitas akademika UIB.",
        "accent_color": "#f7768e",
        "sky_color_top": "#211018",
        "sky_color_bottom": "#421f30",
        "pixel_art_key": "klinik_uib",
        "sort_order": 10,
    },

    # =========================================================================
    # TEMA 3: ORGANISASI UKM & HMPS UIB (10 Kartu)
    # =========================================================================
    {
        "title": "HMPS SISTEM INFORMASI",
        "theme": "ORGANISASI",
        "category_label": "HIMPUNAN PRODI (HIMSI)",
        "constellation_code": "HIM-01",
        "subtitle": "HIMPUNAN MAHASISWA SISTEM INFORMASI",
        "description": "Wadah aspirasi, pengembangan kepemimpinan, workshop teknologi, dan kompetisi akademik mahasiswa Sistem Informasi UIB.",
        "accent_color": "#e5c07b",
        "sky_color_top": "#0c1229",
        "sky_color_bottom": "#1e2c54",
        "pixel_art_key": "org_himsi",
        "sort_order": 1,
    },
    {
        "title": "HMPS TEKNOLOGI INFORMASI",
        "theme": "ORGANISASI",
        "category_label": "HIMPUNAN PRODI (HIMTI)",
        "constellation_code": "HIM-02",
        "subtitle": "HIMPUNAN MAHASISWA TEKNOLOGI INFORMASI",
        "description": "Organisasi mahasiswa prodi TI yang aktif menggelar bootcamp koding, hackathon, dan komunitas open-source.",
        "accent_color": "#68b0ab",
        "sky_color_top": "#0a1c24",
        "sky_color_bottom": "#173b47",
        "pixel_art_key": "org_himti",
        "sort_order": 2,
    },
    {
        "title": "BEM UNIVERSITAS UIB",
        "theme": "ORGANISASI",
        "category_label": "LEMBAGA EKSEKUTIF",
        "constellation_code": "BEM-03",
        "subtitle": "BADAN EKSEKUTIF MAHASISWA UIB",
        "description": "Penggerak utama kegiatan kemahasiswaan tingkat universitas, pengabdian masyarakat, dan kolaborasi antar kampus.",
        "accent_color": "#e0af68",
        "sky_color_top": "#1c150e",
        "sky_color_bottom": "#3b2c1d",
        "pixel_art_key": "org_bem",
        "sort_order": 3,
    },
    {
        "title": "UKM ESPORT UIB",
        "theme": "ORGANISASI",
        "category_label": "UNIT KEGIATAN MAHASISWA",
        "constellation_code": "UKM-04",
        "subtitle": "DIVISI KOMPETITIF E-SPORTS & STRATEGI",
        "description": "Komunitas atlet elektronik kampus yang rutin menjuarai turnamen tingkat regional maupun nasional.",
        "accent_color": "#d9735b",
        "sky_color_top": "#1f1114",
        "sky_color_bottom": "#3d2228",
        "pixel_art_key": "org_esport",
        "sort_order": 4,
    },
    {
        "title": "UKM MUSIK & BAND",
        "theme": "ORGANISASI",
        "category_label": "UNIT KEGIATAN SENI",
        "constellation_code": "UKM-05",
        "subtitle": "HARMONI MUSIK & PERTUNJUKAN KAMPUS",
        "description": "Rumah bagi talenta vokalis, instrumentalis, dan komposer mahasiswa yang menghidupkan panggung acara UIB.",
        "accent_color": "#c996cc",
        "sky_color_top": "#17112b",
        "sky_color_bottom": "#2e2252",
        "pixel_art_key": "org_musik",
        "sort_order": 5,
    },
    {
        "title": "UKM BASKET & FUTSAL",
        "theme": "ORGANISASI",
        "category_label": "UNIT KEGIATAN OLAHRAGA",
        "constellation_code": "UKM-06",
        "subtitle": "SKUAD ATLETIK & SPORTIVITAS UIB",
        "description": "Unit olahraga berprestasi yang membina fisik, kerja sama tim, dan mental juara di berbagai kejuaraan antar universitas.",
        "accent_color": "#7aa2f7",
        "sky_color_top": "#0d152b",
        "sky_color_bottom": "#1b2c57",
        "pixel_art_key": "org_basket",
        "sort_order": 6,
    },
    {
        "title": "UKM TARI & BUDAYA",
        "theme": "ORGANISASI",
        "category_label": "UNIT KEGIATAN BUDAYA",
        "constellation_code": "UKM-07",
        "subtitle": "PELESTARI SENI TARI NUSANTARA & MODERN",
        "description": "Menggabungkan keanggunan tari tradisional Kepulauan Riau dan koreografi kontemporer dalam berbagai festival budaya.",
        "accent_color": "#f7768e",
        "sky_color_top": "#211018",
        "sky_color_bottom": "#421f30",
        "pixel_art_key": "org_tari",
        "sort_order": 7,
    },
    {
        "title": "UKM BAHASA & DEBAT",
        "theme": "ORGANISASI",
        "category_label": "KLUB AKADEMIK & RETORIKA",
        "constellation_code": "UKM-08",
        "subtitle": "ENGLISH DEBATING & PUBLIC SPEAKING",
        "description": "Melatih pemikiran kritis, diplomasi, dan kemampuan debat bahasa asing mahasiswa untuk ajang NUDC & internasional.",
        "accent_color": "#73daca",
        "sky_color_top": "#0b1c1f",
        "sky_color_bottom": "#16383d",
        "pixel_art_key": "org_debat",
        "sort_order": 8,
    },
    {
        "title": "UKM FOTOGRAFI & LENSA",
        "theme": "ORGANISASI",
        "category_label": "MEDIA KREATIF & VISUAL",
        "constellation_code": "UKM-09",
        "subtitle": "FOTOGRAFI, SINEMATOGRAFI & JURNALISTIK",
        "description": "Mengabadikan setiap momen bersejarah kampus melalui karya fotografi jurnalistik, film pendek, dan pameran visual.",
        "accent_color": "#9ece6a",
        "sky_color_top": "#111c12",
        "sky_color_bottom": "#223824",
        "pixel_art_key": "org_fotografi",
        "sort_order": 9,
    },
    {
        "title": "UKM PECINTA ALAM",
        "theme": "ORGANISASI",
        "category_label": "EKSPLORASI & OBSERVASI",
        "constellation_code": "UKM-10",
        "subtitle": "KONSERVASI ALAM & PENGAMATAN LANGIT",
        "description": "Komunitas petualang mahasiswa yang peduli kelestarian lingkungan, ekspedisi alam, dan kemah pengamatan bintang.",
        "accent_color": "#e5c07b",
        "sky_color_top": "#141824",
        "sky_color_bottom": "#283147",
        "pixel_art_key": "org_mapala",
        "sort_order": 10,
    },
]

DEFAULT_LEADERBOARD_SCORES: list[dict[str, Any]] = [
    {
        "player_name": "David",
        "nim": "2231xxx",
        "program_studi": "Sistem Informasi",
        "theme": "DOSEN",
        "difficulty": "HARD",
        "moves": 22,
        "time_seconds": 58,
    },
    {
        "player_name": "Ahmad Pratama",
        "nim": "2331042",
        "program_studi": "Teknologi Informasi",
        "theme": "FASILITAS",
        "difficulty": "MEDIUM",
        "moves": 18,
        "time_seconds": 49,
    },
    {
        "player_name": "Siti Rahmawati",
        "nim": "2331089",
        "program_studi": "Sistem Informasi",
        "theme": "ORGANISASI",
        "difficulty": "EASY",
        "moves": 14,
        "time_seconds": 36,
    },
]


def _resolve_local_images(theme: str, sort_order: int) -> tuple[str, str]:
    """Mengembalikan pasangan path (image_pixel, image_real) di /images/{kategori}/..."""
    folder_map = {
        "DOSEN": "dosen",
        "FASILITAS": "fasilitas",
        "ORGANISASI": "ukm",
    }
    folder = folder_map.get(theme, "fasilitas")
    return (
        f"/images/{folder}/pixel-{sort_order}.png",
        f"/images/{folder}/real-{sort_order}.jpg",
    )


def ensure_default_data_seeded() -> None:
    """Memastikan 30 kartu kampus UIB dan data awal leaderboard tersedia di SQLite."""
    if CampusCard.objects.count() < len(DEFAULT_UIB_CARDS):
        with transaction.atomic():
            CampusCard.objects.all().delete()
            for item in DEFAULT_UIB_CARDS:
                pix_img, real_img = _resolve_local_images(item["theme"], item["sort_order"])
                CampusCard.objects.create(image_pixel=pix_img, image_real=real_img, **item)
    else:
        # Pastikan setiap kartu menunjuk ke pasangan pixel-N.png & real-N.jpg terbaru
        cards_to_update = []
        for card in CampusCard.objects.all():
            pix_img, real_img = _resolve_local_images(card.theme, card.sort_order)
            needs_pixel = not card.image_pixel or card.image_pixel.startswith("/static/cards/") or card.image_pixel.endswith(".svg")
            needs_real = not card.image_real or card.image_real.startswith("/static/cards/") or card.image_real.endswith(".svg")
            if needs_pixel:
                card.image_pixel = pix_img
            if needs_real:
                card.image_real = real_img
            if needs_pixel or needs_real:
                cards_to_update.append(card)
        if cards_to_update:
            CampusCard.objects.bulk_update(cards_to_update, ["image_pixel", "image_real"])

    if not LeaderboardScore.objects.exists():
        with transaction.atomic():
            for entry in DEFAULT_LEADERBOARD_SCORES:
                pts = LeaderboardScore.calculate_score(
                    entry["moves"], entry["time_seconds"], entry["difficulty"]
                )
                LeaderboardScore.objects.create(score_points=pts, **entry)


def get_cards_payload() -> list[dict[str, Any]]:
    """Mengambil seluruh kartu aktif (DOSEN, FASILITAS, ORGANISASI) beserta gambar pixel & foto asli."""
    ensure_default_data_seeded()
    cards = CampusCard.objects.filter(is_active=True).order_by("theme", "sort_order", "id")
    payload = []
    for card in cards:
        pix_fallback, real_fallback = _resolve_local_images(card.theme, card.sort_order)
        image_pixel = card.image_pixel or pix_fallback
        image_real = card.image_real or real_fallback
        payload.append(
            {
                "id": card.id,
                "title": card.title,
                "theme": card.theme,
                "category": card.category_label,
                "constellationCode": card.constellation_code,
                "subtitle": card.subtitle,
                "description": card.description,
                "accentColor": card.accent_color,
                "sortOrder": card.sort_order,
                "imageUrl": image_pixel,
                "imagePixel": image_pixel,
                "imageReal": image_real,
            }
        )
    return payload


def get_leaderboard_payload(limit: int = 15) -> list[dict[str, Any]]:
    """Mengambil daftar peringkat skor teratas dari SQLite."""
    ensure_default_data_seeded()
    scores = LeaderboardScore.objects.all()[:limit]
    return [
        {
            "id": score.id,
            "rank": idx + 1,
            "playerName": score.player_name,
            "npm": score.nim,
            "nim": score.nim,
            "programStudi": score.program_studi,
            "theme": score.theme,
            "difficulty": score.difficulty,
            "moves": score.moves,
            "timeSeconds": score.time_seconds,
            "formattedTime": score.formatted_time,
            "scorePoints": score.score_points,
        }
        for idx, score in enumerate(scores)
    ]


def record_player_score(
    player_name: str,
    nim: str,
    program_studi: str,
    theme: str,
    difficulty: str,
    moves: int,
    time_seconds: int,
) -> LeaderboardScore:
    """Validasi dan simpan skor permainan baru ke tabel LeaderboardScore di SQLite."""
    clean_name = (player_name or "Mahasiswa UIB").strip()[:80] or "Mahasiswa UIB"
    clean_nim = (nim or "").strip()[:30]
    clean_prodi = (program_studi or "Sistem Informasi").strip()[:60] or "Sistem Informasi"
    clean_theme = theme if theme in ("DOSEN", "FASILITAS", "ORGANISASI") else "FASILITAS"
    clean_diff = difficulty if difficulty in ("EASY", "MEDIUM", "HARD") else "MEDIUM"

    safe_moves = max(3, int(moves))
    safe_time = max(1, int(time_seconds))
    points = LeaderboardScore.calculate_score(safe_moves, safe_time, clean_diff)

    return LeaderboardScore.objects.create(
        player_name=clean_name,
        nim=clean_nim,
        program_studi=clean_prodi,
        theme=clean_theme,
        difficulty=clean_diff,
        moves=safe_moves,
        time_seconds=safe_time,
        score_points=points,
    )
