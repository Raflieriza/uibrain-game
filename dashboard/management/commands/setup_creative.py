from django.contrib.auth.models import User
from django.core.management.base import BaseCommand, CommandError

from dashboard.access import CREATIVE_GROUP, ensure_creative_group


class Command(BaseCommand):
    help = 'Buat grup Creative beserta izin tema dan kartu, lalu opsional tambahkan akun.'

    def add_arguments(self, parser):
        parser.add_argument('--username', default='')
        parser.add_argument('--password', default='')

    def handle(self, *args, **options):
        group = ensure_creative_group()
        self.stdout.write(self.style.SUCCESS(f'Grup {CREATIVE_GROUP} siap dengan izin konten.'))

        username = options['username'].strip()
        password = options['password']
        if not username and not password:
            return
        if not username or not password:
            raise CommandError('Isi --username dan --password bersamaan.')

        user, created = User.objects.get_or_create(username=username)
        if created:
            user.is_staff = False
            user.is_superuser = False
        user.is_active = True
        user.set_password(password)
        user.save()
        user.groups.add(group)
        action = 'dibuat' if created else 'diperbarui'
        self.stdout.write(self.style.SUCCESS(f'Akun {username} {action} dan dimasukkan ke grup {CREATIVE_GROUP}.'))
