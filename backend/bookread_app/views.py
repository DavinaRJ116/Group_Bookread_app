from django.shortcuts import render
from django.contrib.auth.models import User
from django.contrib.auth import login, authenticate, logout
from django.contrib.auth.forms import UserCreationForm
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework import status
from django.db.models import Q
from django.db import transaction
from django.utils import timezone
from .models import Book, ReadingGroup, Chapter, Discussion, ChapterProgress
from .serializers import BookSerializer, GroupSerializer, ChapterSerializer, DiscussionSerializer

# === AUTH ===
from django.contrib.auth import login, authenticate
from django.contrib.auth.forms import UserCreationForm

@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    form = UserCreationForm(data=request.data)
    if form.is_valid():
        user = form.save()
        login(request, user)
        return Response({"message": "Registered and logged in"}, status=status.HTTP_201_CREATED)
    return Response(form.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):
    username = request.data.get("username")
    password = request.data.get("password")

    user = authenticate(request, username=username, password=password)
    if user:
        login(request, user)
        return Response({"message": "Login successful"})
    return Response({"error": "Invalid credentials"}, status=status.HTTP_401_UNAUTHORIZED)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout_view(request):
    logout(request)
    return Response({"message": "Logged out"})

# === BOOKS (User: list with search/filter; Admin: CRUD) ===

# ===================== BOOKS =====================

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_books(request):
    """
    Search and filter books.
    Query params:
    - search: substring in title or author
    - genre: exact match from GENRE_CHOICES
    """
    books = Book.objects.all()

    # Search by title or author
    search_query = request.query_params.get("search")
    if search_query:
        books = books.filter(
            Q(title__icontains=search_query) | Q(author__icontains=search_query)
        )

    # Filter by genre
    genre = request.query_params.get("genre")
    if genre:
        books = books.filter(genre=genre)

    serializer = BookSerializer(books, many=True)
    return Response(serializer.data)

# Admin-only book views

        

  # Authenticated users: need token
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_books_authenticated(request):
    """
    Search and filter books for authenticated users.
    Query params:
    - search: substring in title or author
    - genre: exact match from GENRE_CHOICES
    """
    books = Book.objects.all()

    # Search by title or author
    search_query = request.query_params.get("search")
    if search_query:
        books = books.filter(
            Q(title__icontains=search_query) | Q(author__icontains=search_query)
        )

    # Filter by genre
    genre = request.query_params.get("genre")
    if genre:
        books = books.filter(genre=genre)

    serializer = BookSerializer(books, many=True)
    return Response(serializer.data)



@api_view(['GET'])
@permission_classes([AllowAny])
def get_books(request):
    """
    Search and filter books.
    Query params:
      - search: substring in title or author
      - genre: exact match from GENRE_CHOICES
    """
    books = Book.objects.all()

    # Search by title or author (case-insensitive)
    search_query = request.query_params.get('search', None)
    if search_query:
        books = books.filter(
            title__icontains=search_query
        ) | books.filter(
            author__icontains=search_query
        )

    # Filter by genre (exact match)
    genre = request.query_params.get('genre', None)
    if genre:
        books = books.filter(genre=genre)

    serializer = BookSerializer(books, many=True)
    return Response(serializer.data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_book(request):
    """
    Admin-only endpoint to create a new book.
    """
    if not request.user.is_superuser:
        return Response({"error": "Admin only"}, status=status.HTTP_403_FORBIDDEN)

    serializer = BookSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)




@api_view(["PATCH", "DELETE"])
@permission_classes([IsAuthenticated])
def book_detail(request, book_id):
    try:
        book = Book.objects.get(id=book_id)
    except Book.DoesNotExist:
        return Response({"error": "Book not found"}, status=status.HTTP_404_NOT_FOUND)

    if not request.user.is_superuser:
        return Response({"error": "Admin only"}, status=status.HTTP_403_FORBIDDEN)

    if request.method == "PATCH":
        serializer = BookSerializer(book, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    elif request.method == "DELETE":
        book.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


# ===================== GROUPS =====================



@api_view(["POST"])
@permission_classes([IsAuthenticated])
def create_or_join_group(request, book_id):
    data = request.data
    name = data.get("name")
    reading_goals = data.get("reading_goals", "")

    # Create or get group
    group, _ = ReadingGroup.objects.get_or_create(
        name=name,
        book_id=book_id,
    )

    # Add current user
    group.members.add(request.user)

    group.reading_goals = reading_goals
    group.save()

    serializer = GroupSerializer(group)
    return Response(serializer.data)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def search_users(request):
    query = request.GET.get("q", "").strip()
    if query == "":
        return Response([])

    users = User.objects.filter(
        Q(username__icontains=query) | Q(email__icontains=query)
    )
    serializer = UserSerializer(users.distinct(), many=True)
    return Response(serializer.data)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def get_groups(request):
    groups = ReadingGroup.objects.filter(members=request.user)
    serializer = GroupSerializer(groups, many=True)
    return Response(serializer.data)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def get_notifications(request):
    notifications = Notification.objects.filter(recipient=request.user).order_by("-created_at")
    serializer = NotificationSerializer(notifications, many=True)
    return Response(serializer.data)


# ===================== CHAPTERS =====================

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def get_group_chapters(request, group_id):
    """Fetch all chapters for a group (user must be member)"""
    try:
        group = ReadingGroup.objects.get(id=group_id)
    except ReadingGroup.DoesNotExist:
        return Response({"error": "Group not found"}, status=status.HTTP_404_NOT_FOUND)

    if request.user not in group.members.all():
        return Response({"error": "Not a member of this group"}, status=status.HTTP_403_FORBIDDEN)

    chapters = group.chapters.all()
    serializer = ChapterSerializer(chapters, many=True, context={"request": request})
    return Response(serializer.data)


@api_view(["PATCH"])
@permission_classes([IsAuthenticated])
def mark_chapter_as_read(request, chapter_id):
    """Mark a chapter as read/unread for the current user"""
    try:
        chapter = Chapter.objects.get(id=chapter_id)
    except Chapter.DoesNotExist:
        return Response({"error": "Chapter not found"}, status=status.HTTP_404_NOT_FOUND)

    if request.user not in chapter.group.members.all():
        return Response({"error": "Not a member of this group"}, status=status.HTTP_403_FORBIDDEN)

    progress, _ = ChapterProgress.objects.get_or_create(user=request.user, chapter=chapter)

    progress.is_completed = not progress.is_completed
    progress.completed_at = timezone.now() if progress.is_completed else None
    progress.save()

    return Response({
        "message": f"Chapter marked as {'read' if progress.is_completed else 'unread'}",
        "is_completed": progress.is_completed,
    })


# ===================== DISCUSSIONS =====================

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def get_chapter_discussions(request, chapter_id):
    """Get all top-level discussions for a chapter (with replies)"""
    try:
        chapter = Chapter.objects.get(id=chapter_id)
    except Chapter.DoesNotExist:
        return Response({"error": "Chapter not found"}, status=status.HTTP_404_NOT_FOUND)

    if request.user not in chapter.group.members.all():
        return Response({"error": "Not a member of this group"}, status=status.HTTP_403_FORBIDDEN)

    discussions = Discussion.objects.filter(chapter=chapter, parent=None).order_by("created_at")
    serializer = DiscussionSerializer(discussions, many=True, context={"request": request})
    return Response(serializer.data)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def create_discussion_post(request):
    """Create a new discussion post (or reply)"""
    chapter_id = request.data.get("chapter_id")
    content = request.data.get("content")
    parent_id = request.data.get("parent_id")

    if not chapter_id or not content:
        return Response({"error": "chapter_id and content are required"}, status=status.HTTP_400_BAD_REQUEST)

    try:
        chapter = Chapter.objects.get(id=chapter_id)
    except Chapter.DoesNotExist:
        return Response({"error": "Chapter not found"}, status=status.HTTP_404_NOT_FOUND)

    if request.user not in chapter.group.members.all():
        return Response({"error": "Not a member of this group"}, status=status.HTTP_403_FORBIDDEN)

    parent = None
    if parent_id:
        try:
            parent = Discussion.objects.get(id=parent_id, chapter=chapter)
        except Discussion.DoesNotExist:
            return Response({"error": "Parent discussion not found"}, status=status.HTTP_404_NOT_FOUND)

    discussion = Discussion.objects.create(
        chapter=chapter,
        user=request.user,
        content=content,
        parent=parent,
    )

    serializer = DiscussionSerializer(discussion, context={"request": request})
    return Response(serializer.data, status=status.HTTP_201_CREATED)


# ===================== PROGRESS DASHBOARD =====================

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def get_user_progress(request):
    """Get reading progress across all user's groups"""
    groups = ReadingGroup.objects.filter(members=request.user)
    progress_data = []

    for group in groups:
        chapters = group.chapters.all()
        total_chapters = chapters.count()
        completed_chapters = ChapterProgress.objects.filter(
            user=request.user,
            chapter__in=chapters,
            is_completed=True,
        ).count()

        progress_data.append({
            "group_id": group.id,
            "group_name": group.name,
            "book": BookSerializer(group.book).data,
            "total_chapters": total_chapters,
            "completed_chapters": completed_chapters,
            "progress_percentage": (
                (completed_chapters / total_chapters * 100)
                if total_chapters > 0 else 0
            ),
        })

    return Response(progress_data)

