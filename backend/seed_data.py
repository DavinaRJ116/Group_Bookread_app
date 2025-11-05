# seed_data.py
import random
from datetime import date, timedelta
from django.contrib.auth.models import User
from bookread_app.models import Book, ReadingGroup, Chapter, ChapterProgress, Discussion

# ===== 1. Create 20 Users =====
usernames = [
    'emma', 'liam', 'olivia', 'noah', 'ava', 'oliver', 'mia', 'elijah', 
    'charlotte', 'william', 'amelia', 'james', 'harper', 'benjamin', 'evelyn',
    'lucas', 'abigail', 'henry', 'emily', 'alexander'
]
users = []
for uname in usernames:
    user, created = User.objects.get_or_create(
        username=uname,
        defaults={'password': 'pbkdf2_sha256$600000$' + uname + 'salt$fakehash='}
    )
    if created:
        user.set_password('SecurePass123!')
        user.save()
    users.append(user)

# ===== 2. Create 100 Books =====
genres = [choice[0] for choice in Book.GENRE_CHOICES]
book_data = []
for i in range(1, 101):
    genre = random.choice(genres)
    book = Book(
        title=f"Book Title {i}",
        author=f"Author {i % 20}",
        genre=genre,
        description=f"Description for {genre} book #{i}. A compelling read!",
        total_chapters=random.randint(8, 20)
    )
    book_data.append(book)

Book.objects.bulk_create(book_data)
books = list(Book.objects.all())

# ===== 3. Create Reading Groups =====
groups = []
group_id = 1
for i in range(15):
    book = random.choice(books)
    start = date(2025, 11, 1)
    end = start + timedelta(weeks=4)  # 1-month reading period
    group = ReadingGroup(
        name=f"Group {group_id} - {book.title[:20]}",
        book=book,
        start_date=start,
        end_date=end,
        max_members=8
    )
    groups.append(group)
    group_id += 1

ReadingGroup.objects.bulk_create(groups)
groups = list(ReadingGroup.objects.all())

# Add members to groups
for group in groups:
    member_pool = [u for u in users if u not in group.members.all()]
    num_members = random.randint(3, 8)
    selected = random.sample(member_pool, min(num_members, len(member_pool)))
    group.members.set(selected)

# ===== 4. Create Chapters with Deadlines =====
for group in groups:
    current_date = group.start_date
    for ch_num in range(1, group.book.total_chapters + 1):
        Chapter.objects.create(
            group=group,
            title=f"Chapter {ch_num}",
            deadline=current_date
        )
        if ch_num % 2 == 0:  # Every 2 chapters = 1 week
            current_date += timedelta(weeks=1)

# ===== 5. Mark Random Progress =====
chapters = list(Chapter.objects.all())
for user in users[:15]:  # Only 15 users have progress
    user_chapters = [c for c in chapters if user in c.group.members.all()]
    for ch in random.sample(user_chapters, min(5, len(user_chapters))):
        ChapterProgress.objects.get_or_create(
            user=user,
            chapter=ch,
            defaults={'is_completed': True, 'completed_at': date.today()}
        )

# ===== 6. Add Discussion Posts =====
for chapter in chapters[:30]:  # First 30 chapters get discussions
    members = list(chapter.group.members.all())
    if not members:
        continue
    author = random.choice(members)
    post = Discussion.objects.create(
        chapter=chapter,
        user=author,
        content=f"Initial thoughts on {chapter.title}. What did you think?"
    )
    # Add a reply
    replier = random.choice([u for u in members if u != author] or [author])
    Discussion.objects.create(
        chapter=chapter,
        user=replier,
        content="Great point! I especially liked the part about...",
        parent=post
    )

print("✅ Sample data created!")
print(f" - Users: {len(users)}")
print(f" - Books: {len(books)}")
print(f" - Groups: {len(groups)}")
print(f" - Chapters: {Chapter.objects.count()}")