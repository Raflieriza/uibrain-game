from inertia import render


def home(request):
    return render(
        request,
        'Game/Home',
        props={
            'message': 'Pesan dari Django: koneksi app game berhasil.',
        },
    )
