import tempfile
from io import BytesIO

from django.contrib.auth.models import Permission, User
from django.core.files.uploadedfile import SimpleUploadedFile
from django.core.exceptions import ValidationError
from django.test import TestCase, override_settings
from django.urls import reverse
from PIL import Image

from dashboard.access import ensure_creative_group
from dashboard.images import MAX_IMAGE_BYTES
from dashboard.models import CardImage, Theme

MEDIA_ROOT = tempfile.mkdtemp()


def image_file(name, image_format, size=(8, 8), content_type='image/png'):
    buffer = BytesIO()
    Image.new('RGB', size, (120, 40, 160)).save(buffer, format=image_format)
    return SimpleUploadedFile(name, buffer.getvalue(), content_type=content_type)


@override_settings(MEDIA_ROOT=MEDIA_ROOT)
class CreativeAssetTests(TestCase):
    def setUp(self):
        ensure_creative_group()
        self.creative = User.objects.create_user('creative', password='UiBrain-Creative-2026')
        self.creative.groups.add(ensure_creative_group())
        self.outsider = User.objects.create_user('outsider', password='UiBrain-Outsider-2026')
        self.viewer = User.objects.create_user('viewer', password='UiBrain-Viewer-2026')
        self.viewer.user_permissions.add(
            Permission.objects.get(codename='view_theme'),
            Permission.objects.get(codename='view_cardimage'),
        )

    def test_slug_is_stable_and_collisions_get_a_suffix(self):
        first = Theme.objects.create(name='Hello World')
        second = Theme.objects.create(name='hello-world')
        first.name = 'Hello World Revised'
        first.save()
        first.refresh_from_db()
        self.assertEqual(first.slug, 'hello-world')
        self.assertEqual(second.slug, 'hello-world-2')

    def test_outsider_cannot_create_or_open_the_dashboard(self):
        self.client.force_login(self.outsider)
        response = self.client.get(reverse('dashboard-home'))
        self.assertContains(response, 'tidak memiliki izin')
        response = self.client.post(reverse('theme-create'), {'name': 'Rahasia', 'status': 'draft'})
        self.assertContains(response, 'tidak memiliki izin')
        self.assertFalse(Theme.objects.filter(name='Rahasia').exists())

    def test_viewer_cannot_upload(self):
        theme = Theme.objects.create(name='Hutan')
        self.client.force_login(self.viewer)
        response = self.client.post(reverse('card-create'), {
            'name': 'Burung',
            'theme': theme.id,
            'description': '',
            'is_active': 'false',
            'pixel_image': image_file('pixel.png', 'PNG'),
            'real_image': image_file('real.jpg', 'JPEG', content_type='image/jpeg'),
        })
        self.assertContains(response, 'tidak memiliki izin')
        self.assertEqual(CardImage.objects.count(), 0)

    def test_creative_creates_theme_and_uploads_both_images(self):
        self.client.force_login(self.creative)
        response = self.client.post(reverse('theme-create'), {
            'name': 'Hewan',
            'description': 'Satwa',
            'status': 'active',
        })
        theme = Theme.objects.get(name='Hewan')
        self.assertRedirects(response, reverse('theme-detail', args=[theme.slug]))

        response = self.client.post(reverse('card-create'), {
            'name': 'Harimau',
            'theme': theme.id,
            'description': 'Pasangan hutan',
            'is_active': 'true',
            'pixel_image': image_file('pixel.png', 'PNG'),
            'real_image': image_file('real.webp', 'WEBP', content_type='image/webp'),
        })
        card = CardImage.objects.get(name='Harimau')
        self.assertRedirects(response, reverse('card-detail', args=[card.id]))
        self.assertTrue(card.is_active)
        self.assertTrue(card.is_complete)
        self.assertTrue(card.pixel_image.name.startswith('cards/pixel/'))
        self.assertTrue(card.real_image.name.startswith('cards/real/'))
        self.assertTrue(card.pixel_image.name.endswith('.png'))
        self.assertTrue(card.real_image.name.endswith('.webp'))
        self.assertEqual(CardImage.objects.playable().get().id, card.id)

        response = self.client.get(reverse('card-list'))
        self.assertContains(response, 'Harimau')
        response = self.client.get(reverse('theme-detail', args=[theme.slug]))
        self.assertContains(response, 'Harimau')
        response = self.client.get(reverse('card-create'))
        self.assertContains(response, 'Hewan')

    def test_edit_keeps_existing_images(self):
        theme = Theme.objects.create(name='Kota', status=Theme.Status.ACTIVE)
        card = CardImage.objects.create(
            theme=theme,
            name='Jembatan',
            pixel_image=image_file('pixel.png', 'PNG'),
            real_image=image_file('real.jpg', 'JPEG', content_type='image/jpeg'),
            is_active=True,
        )
        pixel_name = card.pixel_image.name
        real_name = card.real_image.name
        self.client.force_login(self.creative)
        response = self.client.post(reverse('card-edit', args=[card.id]), {
            'name': 'Jembatan Tua',
            'theme': theme.id,
            'description': 'Tetap ada fotonya',
            'is_active': 'true',
        })
        card.refresh_from_db()
        self.assertRedirects(response, reverse('card-detail', args=[card.id]))
        self.assertEqual(card.name, 'Jembatan Tua')
        self.assertEqual(card.pixel_image.name, pixel_name)
        self.assertEqual(card.real_image.name, real_name)
        self.assertTrue(card.pixel_image.storage.exists(pixel_name))

    def test_activation_requires_both_images_and_rejects_bad_files(self):
        theme = Theme.objects.create(name='Laut')
        card = CardImage(
            theme=theme,
            name='Ikan',
            pixel_image=image_file('pixel.png', 'PNG'),
            is_active=True,
        )
        with self.assertRaises(ValidationError):
            card.full_clean()

        self.client.force_login(self.creative)
        response = self.client.post(reverse('card-create'), {
            'name': 'Ikan',
            'theme': theme.id,
            'description': '',
            'is_active': 'false',
            'pixel_image': SimpleUploadedFile('catatan.jpg', b'bukan gambar', content_type='image/jpeg'),
            'real_image': image_file('asli.gif', 'GIF', content_type='image/gif'),
        })
        self.assertContains(response, 'bukan gambar JPG, PNG, atau WebP')
        self.assertEqual(CardImage.objects.count(), 0)

        response = self.client.post(reverse('card-create'), {
            'name': 'Ikan Besar',
            'theme': theme.id,
            'description': '',
            'is_active': 'false',
            'pixel_image': SimpleUploadedFile('besar.png', b'x' * (MAX_IMAGE_BYTES + 1), content_type='image/png'),
            'real_image': image_file('real.png', 'PNG'),
        })
        self.assertContains(response, 'maksimal 5 MB')

    def test_theme_with_cards_cannot_be_deleted(self):
        theme = Theme.objects.create(name='Gunung')
        CardImage.objects.create(
            theme=theme,
            name='Puncak',
            pixel_image=image_file('pixel.png', 'PNG'),
            real_image=image_file('real.jpg', 'JPEG', content_type='image/jpeg'),
        )
        self.client.force_login(self.creative)
        response = self.client.post(reverse('theme-delete', args=[theme.slug]), follow=True)
        self.assertTrue(Theme.objects.filter(pk=theme.pk).exists())
        self.assertContains(response, 'masih memiliki')

    def test_toggle_rejects_incomplete_card(self):
        theme = Theme.objects.create(name='Sawah')
        card = CardImage.objects.create(
            theme=theme,
            name='Padi',
            pixel_image=image_file('pixel.png', 'PNG'),
        )
        self.client.force_login(self.creative)
        response = self.client.post(reverse('card-toggle', args=[card.id]))
        card.refresh_from_db()
        self.assertFalse(card.is_active)
        follow = self.client.get(response['Location'])
        self.assertContains(follow, 'belum bisa diaktifkan')
