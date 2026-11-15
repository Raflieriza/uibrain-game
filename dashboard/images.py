from pathlib import Path
from uuid import uuid4

from django.core.exceptions import ValidationError
from PIL import Image, UnidentifiedImageError

MAX_IMAGE_MB = 5
MAX_IMAGE_BYTES = MAX_IMAGE_MB * 1024 * 1024
ACCEPTED_FORMATS = {
    'JPEG': '.jpg',
    'PNG': '.png',
    'WEBP': '.webp',
}


def pixel_upload_path(instance, filename):
    return f'cards/pixel/{Path(filename).name}'


def real_upload_path(instance, filename):
    return f'cards/real/{Path(filename).name}'


def validate_uploaded_image(upload):
    """Accept JPG, PNG, and WebP after inspecting the file contents."""
    if upload is None:
        return upload
    if upload.size > MAX_IMAGE_BYTES:
        raise ValidationError(f'Ukuran file maksimal {MAX_IMAGE_MB} MB.')

    try:
        image = Image.open(upload)
        image.verify()
        upload.seek(0)
        image = Image.open(upload)
        image.load()
    except (UnidentifiedImageError, OSError, ValueError) as exc:
        raise ValidationError(
            'Isi file bukan gambar JPG, PNG, atau WebP yang valid.'
        ) from exc
    finally:
        upload.seek(0)

    image_format = (image.format or '').upper()
    if image_format == 'MPO':
        image_format = 'JPEG'
    suffix = ACCEPTED_FORMATS.get(image_format)
    if suffix is None:
        raise ValidationError('Isi file bukan gambar JPG, PNG, atau WebP yang valid.')

    upload.name = f'{uuid4().hex}{suffix}'
    upload.seek(0)
    return upload
