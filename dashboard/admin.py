from django.contrib import admin

from .models import CardImage, Theme


@admin.register(Theme)
class ThemeAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug', 'status', 'updated_at')
    list_filter = ('status',)
    search_fields = ('name',)
    readonly_fields = ('slug', 'created_at', 'updated_at')


@admin.register(CardImage)
class CardImageAdmin(admin.ModelAdmin):
    list_display = ('name', 'theme', 'is_active', 'updated_at')
    list_filter = ('is_active', 'theme')
    search_fields = ('name',)
    readonly_fields = ('created_at', 'updated_at')
