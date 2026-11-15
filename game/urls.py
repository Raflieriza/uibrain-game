from django.urls import path

from . import views

urlpatterns = [
    path('', views.landing, name='game-home'),
    path('bermain/', views.difficulty, name='game-difficulty'),
    path('bermain/tema/', views.themes, name='game-themes'),
    path('bermain/<slug:slug>/lagi/', views.play_again, name='game-again'),
    path('bermain/<slug:slug>/', views.play, name='game-play'),
]
