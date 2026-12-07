from django.contrib import admin
from .models import CampusCard, LeaderboardScore


@admin.register(CampusCard)
class CampusCardAdmin(admin.ModelAdmin):
    list_display = (
        "theme",
        "sort_order",
        "constellation_code",
        "title",
        "category_label",
        "pixel_art_key",
        "is_active",
    )
    list_display_links = ("title",)
    list_filter = ("theme", "is_active")
    search_fields = ("title", "subtitle", "description", "constellation_code")
    ordering = ("theme", "sort_order", "id")


@admin.register(LeaderboardScore)
class LeaderboardScoreAdmin(admin.ModelAdmin):
    list_display = (
        "player_name",
        "nim",
        "program_studi",
        "theme",
        "difficulty",
        "score_points",
        "moves",
        "time_seconds",
        "created_at",
    )
    list_filter = ("theme", "difficulty", "program_studi")
    search_fields = ("player_name", "nim")
    ordering = ("-score_points", "time_seconds", "moves")
