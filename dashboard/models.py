from django.core.exceptions import ValidationError
from django.db import models
from django.utils.text import slugify

from .images import pixel_upload_path, real_upload_path

LEVELS = (
    ('Easy', 4),
    ('Medium', 8),
    ('Hard', 12),
)


class StoredText(models.TextField):
    def db_type(self, connection):
        if connection.vendor == 'mysql':
            return 'text'
        return super().db_type(connection)


class Theme(models.Model):
    class Status(models.TextChoices):
        DRAFT = 'draft', 'Draf'
        ACTIVE = 'active', 'Aktif'
        COMING_SOON = 'coming_soon', 'Segera hadir'

    id = models.BigAutoField(primary_key=True)
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(max_length=120, unique=True, blank=True)
    description = StoredText(blank=True)
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.DRAFT,
        db_default=Status.DRAFT,
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'themes'
        ordering = ['name']
        verbose_name = 'tema'
        verbose_name_plural = 'tema'

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = unique_theme_slug(self.name, self)
        super().save(*args, **kwargs)


class CardImageQuerySet(models.QuerySet):
    def complete(self):
        return self.exclude(pixel_image='').exclude(real_image='')

    def playable(self):
        """Active, complete cards that belong to a published theme."""
        return self.complete().filter(
            is_active=True,
            theme__status=Theme.Status.ACTIVE,
        )


class CardImage(models.Model):
    """One row is one paired identity.

    Gameplay shows pixel_image on both cards when they are first opened.
    If the two opened cards share this id, the second card changes to
    real_image and the first card stays on the pixel image.
    """

    id = models.BigAutoField(primary_key=True)
    theme = models.ForeignKey(
        Theme,
        on_delete=models.PROTECT,
        related_name='cards',
    )
    name = models.CharField(max_length=150)
    description = StoredText(blank=True)
    pixel_image = models.ImageField(
        upload_to=pixel_upload_path,
        max_length=255,
        blank=True,
    )
    real_image = models.ImageField(
        upload_to=real_upload_path,
        max_length=255,
        blank=True,
    )
    is_active = models.BooleanField(default=False, db_default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    objects = CardImageQuerySet.as_manager()

    class Meta:
        db_table = 'card_images'
        ordering = ['-updated_at', '-id']
        verbose_name = 'kartu'
        verbose_name_plural = 'kartu'

    def __str__(self):
        return self.name

    @property
    def is_complete(self):
        return bool(self.pixel_image) and bool(self.real_image)

    def clean(self):
        super().clean()
        if self.is_active and not self.is_complete:
            raise ValidationError(
                {
                    'is_active': (
                        'Kartu hanya bisa diaktifkan setelah gambar pixel dan foto asli tersedia.'
                    ),
                }
            )


def unique_theme_slug(name, instance):
    base = (slugify(name) or 'tema')[:120]
    slug = base
    index = 2
    taken = Theme.objects.all()
    if instance.pk:
        taken = taken.exclude(pk=instance.pk)
    while taken.filter(slug=slug).exists():
        suffix = f'-{index}'
        slug = f'{base[:120 - len(suffix)]}{suffix}'
        index += 1
    return slug


def level_readiness(active_complete_count):
    return [
        {
            'name': name,
            'required': required,
            'ready': active_complete_count >= required,
            'label': 'Siap' if active_complete_count >= required else f'Kurang {required - active_complete_count}',
        }
        for name, required in LEVELS
    ]
