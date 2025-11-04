from django.contrib import admin

# Register your models here.
from django.contrib.auth.models import User
from .models import Book, ReadingGroup, Chapter, ChapterProgress, Discussion

# Optional: enhance built-in User display
class UserAdmin(admin.ModelAdmin):
    list_display = ('id', 'username', 'email', 'date_joined')
    search_fields = ('username', 'email')

# Re-register User with enhanced view
admin.site.unregister(User)
admin.site.register(User, UserAdmin)

# Register your models
@admin.register(Book)
class BookAdmin(admin.ModelAdmin):
    list_display = ['id', 'title', 'author', 'genre']
    list_filter = ['genre']

@admin.register(ReadingGroup)
class GroupAdmin(admin.ModelAdmin):
    list_display = ['id', 'name', 'book', 'start_date', 'end_date']
    filter_horizontal = ['members']  # nice widget for ManyToMany

@admin.register(Chapter)
class ChapterAdmin(admin.ModelAdmin):
    list_display = ['id', 'title', 'group', 'deadline']
    list_filter = ['group__book', 'deadline']

@admin.register(ChapterProgress)
class ProgressAdmin(admin.ModelAdmin):
    list_display = ['user', 'chapter', 'is_completed', 'completed_at']
    list_filter = ['is_completed', 'chapter__group']

@admin.register(Discussion)
class DiscussionAdmin(admin.ModelAdmin):
    list_display = ['id', 'user', 'chapter', 'created_at', 'parent']
    list_filter = ['chapter__group', 'user']