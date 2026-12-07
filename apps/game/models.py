"""
Model Basis Data (ORM) untuk Permainan UIBrain.

Django ORM (Object-Relational Mapping) memungkinkan kita mendefinisikan
tabel database SQLite menggunakan class Python tanpa menulis query SQL manual.
"""
from django.db import models


class CampusCard(models.Model):
    """
    Model Kartu Observatorium Kampus Universitas Internasional Batam (UIB).
    
    Menyimpan metadata 30 kartu terbagi dalam 3 tema konstelasi:
    1. DOSEN: Jajaran dosen pengajar dan akademisi UIB
    2. FASILITAS: Gedung, laboratorium, perpustakaan, dan fasilitas kampus
    3. ORGANISASI: Himpunan Mahasiswa Program Studi (HMPS) dan UKM
    """

    class ThemeChoices(models.TextChoices):
        DOSEN = "DOSEN", "Dosen & Akademisi UIB"
        FASILITAS = "FASILITAS", "Fasilitas & Lokasi Kampus"
        ORGANISASI = "ORGANISASI", "Organisasi UKM & HMPS"

    title = models.CharField(
        max_length=100,
        unique=True,
        help_text="Nama dosen, fasilitas, atau organisasi (contoh: 'Dr. Hendra, M.Kom.')",
    )
    theme = models.CharField(
        max_length=20,
        choices=ThemeChoices.choices,
        default=ThemeChoices.FASILITAS,
        db_index=True,
        help_text="Kategori tema kartu untuk filtering di game",
    )
    category_label = models.CharField(
        max_length=50,
        default="FASILITAS UIB",
        help_text="Sub-label seperti 'HMPS', 'UKM', 'DOSEN TEKNIK INFORMATIKA', dll.",
    )
    constellation_code = models.CharField(
        max_length=30,
        default="UIB-01",
        help_text="Kode katalog observatorium bergaya astronomi (contoh: ORI-01, TEC-02).",
    )
    subtitle = models.CharField(
        max_length=140,
        default="UNIVERSITAS INTERNASIONAL BATAM",
        help_text="Keterangan singkat / instansi",
    )
    description = models.TextField(
        blank=True,
        help_text="Deskripsi lengkap yang muncul di Ensiklopedia/Atlas Kartu.",
    )
    accent_color = models.CharField(
        max_length=20,
        default="#d4a359",
        help_text="Warna aksen heksadesimal untuk border & teks (contoh: #e5c07b)",
    )
    sky_color_top = models.CharField(
        max_length=20,
        default="#0e1329",
        help_text="Warna gradien langit atas pada frame ilustrasi kartu",
    )
    sky_color_bottom = models.CharField(
        max_length=20,
        default="#1c254a",
        help_text="Warna gradien langit bawah pada frame ilustrasi kartu",
    )
    pixel_art_key = models.CharField(
        max_length=40,
        default="gedung_utama",
        help_text="Kunci ID sprite pixel art di cardTextures.ts (contoh: 'dosen_glasses_blue')",
    )
    image_pixel = models.CharField(
        max_length=255,
        blank=True,
        default="",
        help_text="Path gambar pixel art (contoh: '/static/cards/pixel/card_1.png')",
    )
    image_real = models.CharField(
        max_length=255,
        blank=True,
        default="",
        help_text="Path foto asli utuh (contoh: '/static/cards/real/card_1.jpg')",
    )
    sort_order = models.PositiveSmallIntegerField(
        default=1,
        help_text="Urutan tampilan kartu di Ensiklopedia/Atlas",
    )
    is_active = models.BooleanField(
        default=True,
        help_text="Jika True, kartu ini akan ikut serta dalam pengacakan deck permainan",
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["theme", "sort_order", "id"]
        verbose_name = "Kartu Observatorium UIB"
        verbose_name_plural = "Kartu Observatorium UIB"

    def __str__(self) -> str:
        return f"[{self.theme}] {self.title}"


class LeaderboardScore(models.Model):
    """
    Model Catatan Skor Pemain (Leaderboard).

    Menyimpan hasil akhir permainan setelah pemain berhasil mencocokkan seluruh pasang kartu.
    Dilengkapi perhitungan poin skor otomatis berdasarkan langkah dan waktu.
    """

    class DifficultyChoices(models.TextChoices):
        EASY = "EASY", "Easy (2x3 - 3 Pasang)"
        MEDIUM = "MEDIUM", "Medium (3x4 - 6 Pasang)"
        HARD = "HARD", "Hard (4x4 - 8 Pasang)"

    player_name = models.CharField(max_length=80, help_text="Nama mahasiswa")
    nim = models.CharField(max_length=30, blank=True, default="", help_text="Nomor Induk Mahasiswa")
    program_studi = models.CharField(max_length=60, default="Sistem Informasi")
    theme = models.CharField(
        max_length=20,
        choices=CampusCard.ThemeChoices.choices,
        default=CampusCard.ThemeChoices.FASILITAS,
    )
    difficulty = models.CharField(
        max_length=15,
        choices=DifficultyChoices.choices,
        default=DifficultyChoices.MEDIUM,
    )
    moves = models.PositiveIntegerField(help_text="Total jumlah langkah / tebakan kartu")
    time_seconds = models.PositiveIntegerField(help_text="Total waktu bermain dalam detik")
    score_points = models.PositiveIntegerField(default=0, help_text="Skor akhir yang dihitung sistem")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-score_points", "time_seconds", "moves", "created_at"]
        verbose_name = "Catatan Skor Observatorium"
        verbose_name_plural = "Catatan Skor Observatorium"

    def __str__(self) -> str:
        return f"{self.player_name} ({self.theme}/{self.difficulty}) - {self.score_points} pts"

    @property
    def formatted_time(self) -> str:
        """Mengubah detik ke format string menit:detik (contoh: 01:25)."""
        mins = self.time_seconds // 60
        secs = self.time_seconds % 60
        return f"{mins:02d}:{secs:02d}"

    @staticmethod
    def calculate_score(moves: int, time_seconds: int, difficulty: str) -> int:
        """
        Menghitung poin skor akhir secara otomatis di server Django.
        Semakin sedikit langkah dan semakin cepat waktu selesai, semakin tinggi skornya!
        """
        base_map = {"EASY": 1000, "MEDIUM": 2000, "HARD": 3500}
        ideal_moves_map = {"EASY": 3, "MEDIUM": 6, "HARD": 8}

        base = base_map.get(difficulty, 2000)
        ideal_moves = ideal_moves_map.get(difficulty, 6)

        extra_moves_penalty = max(0, int(moves) - ideal_moves) * 35
        time_penalty = max(0, int(time_seconds)) * 8
        return max(150, base - extra_moves_penalty - time_penalty)
