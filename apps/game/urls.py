"""
Routing URL Aplikasi Game UIBrain.

Di Django, urls.py bertugas memetakan URL path yang diakses oleh browser
ke fungsi controller (view) yang sesuai di views.py.
"""
from django.urls import path
from . import views

app_name = "game"

urlpatterns = [
    # Halaman Utama SPA UIBrain (Inertia.js -> React Game/Index)
    path("", views.index, name="index"),

    # Endpoint POST untuk menyimpan skor dari Inertia `router.post('/scores/', ...)`
    path("scores/", views.submit_score, name="submit_score"),

    # Alias API JSON opsional
    path("api/scores/", views.submit_score, name="api_submit_score"),
]
