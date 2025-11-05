from django.db import models

# Create your models here.
from django.contrib.auth.models import User

# ===== BOOK =====
class Book(models.Model):
    GENRE_CHOICES = [
        ('fiction', 'Fiction'),
        ('nonfiction', 'Non-Fiction'),
        ('sci-fi', 'Science Fiction'),
        ('fantasy', 'Fantasy'),
        ('mystery', 'Mystery'),
        ('biography', 'Biography'),
        ('history', 'History'),
        ('self-help', 'Self-Help'),
        ('other', 'Other'),
    ]
    title = models.CharField(max_length=200)
    author = models.CharField(max_length=100)
    genre = models.CharField(max_length=20, choices=GENRE_CHOICES, default='other')
    description = models.TextField()
    total_chapters = models.PositiveIntegerField(default=1)

    def __str__(self):
        return self.title
# ===== READING GROUP =====
class ReadingGroup(models.Model):
    name = models.CharField(max_length=200)
    book = models.ForeignKey(Book, on_delete=models.CASCADE, related_name='groups')
    members = models.ManyToManyField(User, related_name='reading_groups', blank=True)
    start_date = models.DateField()
    end_date = models.DateField()
    max_members = models.PositiveIntegerField(default=8) 

    def __str__(self):
        return f"Group {self.id} - {self.name} reading {self.book.title}"

# ===== CHAPTER =====
class Chapter(models.Model):
    group = models.ForeignKey(ReadingGroup, on_delete=models.CASCADE, related_name='chapters')
    title = models.CharField(max_length=200)
    deadline = models.DateField()
    # We'll track who read it via a separate progress model (cleaner)

    def __str__(self):
        return f"Chapter {self.id} - {self.title} for {self.group}"


# ===== CHAPTER PROGRESS (who read what) =====
class ChapterProgress(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    chapter = models.ForeignKey(Chapter, on_delete=models.CASCADE)
    is_completed = models.BooleanField(default=False)
    completed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        unique_together = ('user', 'chapter')

    def __str__(self):
        return f"{self.user.username} - {self.chapter.title} - {'✅' if self.is_completed else '⏳'}"


# ===== DISCUSSION =====
class Discussion(models.Model):
    chapter = models.ForeignKey(Chapter, on_delete=models.CASCADE, related_name='discussions')
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    content = models.TextField()
    parent = models.ForeignKey('self', on_delete=models.CASCADE, null=True, blank=True, related_name='replies')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Discussion {self.id} by {self.user.username} on {self.chapter}"