from django.urls import path

from . import views

urlpatterns = [
    path('login/', views.login_view, name='dashboard-login'),
    path('logout/', views.logout_view, name='dashboard-logout'),
    path('', views.home, name='dashboard-home'),
    path('themes/', views.theme_list, name='theme-list'),
    path('themes/new/', views.theme_create, name='theme-create'),
    path('themes/<slug:slug>/edit/', views.theme_edit, name='theme-edit'),
    path('themes/<slug:slug>/delete/', views.theme_delete, name='theme-delete'),
    path('themes/<slug:slug>/', views.theme_detail, name='theme-detail'),
    path('cards/', views.card_list, name='card-list'),
    path('cards/new/', views.card_create, name='card-create'),
    path('cards/<int:card_id>/edit/', views.card_edit, name='card-edit'),
    path('cards/<int:card_id>/toggle/', views.card_toggle, name='card-toggle'),
    path('cards/<int:card_id>/', views.card_detail, name='card-detail'),
]
