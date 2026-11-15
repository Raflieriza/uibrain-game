import json
import tempfile
from html import unescape
from io import BytesIO
from unittest.mock import patch

from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase, override_settings
from django.urls import reverse
from PIL import Image

from dashboard.models import CardImage, Theme

MEDIA_ROOT = tempfile.mkdtemp()


def image_file(name, image_format="PNG"):
    buffer = BytesIO()
    Image.new("RGB", (12, 12), (90, 40, 140)).save(buffer, format=image_format)
    content_type = "image/jpeg" if image_format == "JPEG" else "image/png"
    return SimpleUploadedFile(name, buffer.getvalue(), content_type=content_type)


def page_json(response):
    html = response.content.decode()
    marker = '<script data-page="app" type="application/json">'
    start = html.find(marker)
    if start < 0:
        raise AssertionError(html[:500])
    start += len(marker)
    end = html.find("</script>", start)
    return json.loads(unescape(html[start:end]))


def page_props(response):
    return page_json(response)["props"]


def make_card(theme, name, active=True, pixel=True, real=True):
    fields = {
        "theme": theme,
        "name": name,
        "description": f"Info {name}",
        "is_active": active,
    }
    if pixel:
        fields["pixel_image"] = image_file(f"{name}-pixel.png")
    if real:
        fields["real_image"] = image_file(f"{name}-real.jpg", "JPEG")
    return CardImage.objects.create(**fields)


@override_settings(MEDIA_ROOT=MEDIA_ROOT)
class GameFlowTests(TestCase):
    def test_landing_and_difficulty_keep_the_previous_choice(self):
        landing = self.client.get(reverse("game-home"))
        self.assertEqual(page_json(landing)["component"], "Game/Landing")
        difficulty = self.client.get(reverse("game-difficulty") + "?level=Medium")
        self.assertEqual(page_json(difficulty)["component"], "Game/Difficulty")
        props = page_props(difficulty)
        self.assertEqual(props["selected"], "Medium")
        self.assertEqual([level["cards"] for level in props["levels"]], [8, 16, 24])

    def test_theme_list_hides_drafts_and_locks_incomplete_themes(self):
        Theme.objects.create(name="Rahasia Draf", status=Theme.Status.DRAFT)
        soon = Theme.objects.create(name="Sayap Baru", status=Theme.Status.COMING_SOON)
        make_card(soon, "Tidak tampil")
        short = Theme.objects.create(name="Taman", status=Theme.Status.ACTIVE)
        for index in range(3):
            make_card(short, f"Pohon {index}")
        make_card(short, "Setengah", pixel=True, real=False)
        make_card(short, "Nonaktif", active=False)
        ready = Theme.objects.create(name="Gedung", status=Theme.Status.ACTIVE)
        for index in range(4):
            make_card(ready, f"Ruang {index}")

        response = self.client.get(reverse("game-themes") + "?level=Easy")
        self.assertNotContains(response, "Rahasia Draf")
        props = page_props(response)
        by_name = {theme["name"]: theme for theme in props["themes"]}
        self.assertEqual(by_name["Sayap Baru"]["reason"], "Segera hadir")
        self.assertFalse(by_name["Sayap Baru"]["selectable"])
        self.assertEqual(by_name["Taman"]["reason"], "3 dari 4 pasangan tersedia")
        self.assertFalse(by_name["Taman"]["selectable"])
        self.assertTrue(by_name["Gedung"]["selectable"])

        added = Theme.objects.create(name="Perpustakaan", status=Theme.Status.ACTIVE)
        for index in range(4):
            make_card(added, f"Buku {index}")
        again = page_props(self.client.get(reverse("game-themes") + "?level=Easy"))
        self.assertIn("Perpustakaan", [theme["name"] for theme in again["themes"]])

    def test_session_uses_storage_urls_and_stays_fixed_until_restart(self):
        theme = Theme.objects.create(name="Kampus Malam", status=Theme.Status.ACTIVE)
        for index in range(6):
            make_card(theme, f"Kartu {index}")
        url = reverse("game-play", args=[theme.slug]) + "?level=Easy"
        first = page_props(self.client.get(url))["board"]
        second = page_props(self.client.get(url))["board"]
        self.assertEqual(first["session_id"], second["session_id"])
        self.assertEqual(
            [card["position_id"] for card in first["cards"]],
            [card["position_id"] for card in second["cards"]],
        )
        self.assertEqual(len(first["cards"]), 8)
        self.assertEqual(first["columns"], 4)
        self.assertEqual(first["rows"], 2)
        pair_ids = [card["pair_id"] for card in first["cards"]]
        self.assertEqual(len(set(pair_ids)), 4)
        self.assertTrue(all(pair_ids.count(pair_id) == 2 for pair_id in set(pair_ids)))
        self.assertEqual(len({card["position_id"] for card in first["cards"]}), 8)
        self.assertTrue(first["cards"][0]["pixel_url"].startswith("/media/cards/pixel/"))
        self.assertTrue(first["cards"][0]["real_url"].startswith("/media/cards/real/"))

        with patch("game.board.random.sample", side_effect=lambda population, k: list(population)[:k]):
            restarted = self.client.post(reverse("game-again", args=[theme.slug]) + "?level=Easy")
        self.assertRedirects(restarted, url)
        third = page_props(self.client.get(url))["board"]
        self.assertNotEqual(third["session_id"], first["session_id"])

    def test_medium_and_hard_follow_available_stock(self):
        theme = Theme.objects.create(name="Arsip", status=Theme.Status.ACTIVE)
        for index in range(8):
            make_card(theme, f"Arsip {index}")
        medium = page_props(self.client.get(reverse("game-play", args=[theme.slug]) + "?level=Medium"))["board"]
        self.assertEqual(len(medium["cards"]), 16)
        self.assertEqual(medium["columns"], 4)
        self.assertEqual(medium["rows"], 4)
        hard_page = self.client.get(reverse("game-themes") + "?level=Hard")
        hard = {item["name"]: item for item in page_props(hard_page)["themes"]}["Arsip"]
        self.assertEqual(hard["reason"], "8 dari 12 pasangan tersedia")
        self.assertFalse(hard["selectable"])
        blocked = self.client.get(reverse("game-play", args=[theme.slug]) + "?level=Hard")
        self.assertRedirects(blocked, "/bermain/tema/?level=Hard&notice=unavailable")
        for index in range(4):
            make_card(theme, f"Tambahan {index}")
        hard = page_props(self.client.get(reverse("game-play", args=[theme.slug]) + "?level=Hard"))["board"]
        self.assertEqual(len(hard["cards"]), 24)
        self.assertEqual(hard["columns"], 6)
        self.assertEqual(hard["rows"], 4)

    def test_direct_play_rejects_a_draft_theme(self):
        theme = Theme.objects.create(name="Draf Tertutup", status=Theme.Status.DRAFT)
        response = self.client.get(reverse("game-play", args=[theme.slug]) + "?level=Easy")
        self.assertRedirects(response, "/bermain/tema/?level=Easy&notice=invalid")
