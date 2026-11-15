from django import forms

from .images import MAX_IMAGE_BYTES, MAX_IMAGE_MB, validate_uploaded_image
from .models import CardImage, Theme


class BoundedImageField(forms.ImageField):
    def to_python(self, data):
        if data in self.empty_values:
            return None
        if getattr(data, 'size', 0) > MAX_IMAGE_BYTES:
            raise forms.ValidationError(
                f'Ukuran file maksimal {MAX_IMAGE_MB} MB.',
                code='max_size',
            )
        return super().to_python(data)


class ThemeForm(forms.ModelForm):
    class Meta:
        model = Theme
        fields = ['name', 'description', 'status']
        error_messages = {
            'name': {
                'required': 'Nama tema wajib diisi.',
                'unique': 'Nama tema ini sudah dipakai.',
                'max_length': 'Nama tema maksimal 100 karakter.',
            },
        }

    def clean_name(self):
        return ' '.join(self.cleaned_data['name'].split())


class CardImageForm(forms.ModelForm):
    pixel_image = BoundedImageField(required=False)
    real_image = BoundedImageField(required=False)

    class Meta:
        model = CardImage
        fields = [
            'name',
            'theme',
            'description',
            'pixel_image',
            'real_image',
            'is_active',
        ]
        error_messages = {
            'name': {
                'required': 'Nama kartu wajib diisi.',
                'max_length': 'Nama kartu maksimal 150 karakter.',
            },
            'theme': {
                'required': 'Pilih tema untuk kartu ini.',
            },
        }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        creating = self.instance.pk is None
        self.fields['pixel_image'].required = creating or not self.instance.pixel_image
        self.fields['real_image'].required = creating or not self.instance.real_image
        self.fields['pixel_image'].validators.append(validate_uploaded_image)
        self.fields['real_image'].validators.append(validate_uploaded_image)
        self.fields['pixel_image'].error_messages['required'] = (
            'Unggah gambar pixel 12-bit.'
        )
        self.fields['real_image'].error_messages['required'] = 'Unggah foto asli.'
        self.fields['pixel_image'].error_messages['invalid_image'] = (
            'Isi file bukan gambar JPG, PNG, atau WebP yang valid.'
        )
        self.fields['real_image'].error_messages['invalid_image'] = (
            'Isi file bukan gambar JPG, PNG, atau WebP yang valid.'
        )

    def clean_name(self):
        return ' '.join(self.cleaned_data['name'].split())

    def clean(self):
        cleaned = super().clean()
        pixel = cleaned.get('pixel_image') or self.instance.pixel_image
        real = cleaned.get('real_image') or self.instance.real_image
        if cleaned.get('is_active') and not (pixel and real):
            self.add_error(
                'is_active',
                'Kartu hanya bisa diaktifkan setelah gambar pixel dan foto asli tersedia.',
            )
        if cleaned.get('pixel_image') and cleaned['pixel_image'].size > MAX_IMAGE_MB * 1024 * 1024:
            self.add_error('pixel_image', f'Ukuran file maksimal {MAX_IMAGE_MB} MB.')
        return cleaned


def form_errors(form):
    errors = {}
    for field, messages in form.errors.items():
        key = 'form' if field == '__all__' else field
        errors[key] = str(messages[0])
    return errors
