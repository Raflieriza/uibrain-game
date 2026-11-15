from inertia import render


def home(request):
    return render(
        request,
        'Dashboard/Home',
        props={
            'message': 'Pesan dari Django: koneksi app dashboard berhasil.',
        },
    )
