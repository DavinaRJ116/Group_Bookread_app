from django.shortcuts import render
from django.contrib.auth.models import User
from django.contrib.auth import login, authenticate, logout
from django.contrib.auth.forms import UserCreationForm
from django.db import transaction
from django.utils import timezone
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework import status
from .models import Book, ReadingGroup, Chapter, Discussion, ChapterProgress
from .serializers import BookSerializer, GroupSerializer, ChapterSerializer, DiscussionSerializer


# === AUTH ===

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
    username = request.data.get('username')
    password = request.data.get('password')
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


# === BOOKS ===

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

    search_query = request.query_params.get('search')
    if search_query:
        books = books.filter(title__icontains=search_query) | \
                books.filter(author__icontains=search_query)

    genre = request.query_params.get('genre')
    if genre:
        books = books.filter(genre=genre)

    serializer = BookSerializer(books, many=True)
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_book_detail(request, book_id):
    """Retrieve a single book by ID."""
    try:
        book = Book.objects.get(id=book_id)
    except Book.DoesNotExist:
        return Response({"error": "Book not found"}, status=status.HTTP_404_NOT_FOUND)
    serializer = BookSerializer(book)
    return Response(serializer.data)


# === ADMIN: Book CRUD (superuser only) ===

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_book(request):
    if not request.user.is_superuser:
        return Response({"error": "Admin only"}, status=status.HTTP_403_FORBIDDEN)
    serializer = BookSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def book_detail(request, book_id):
    try:
        book = Book.objects.get(id=book_id)
    except Book.DoesNotExist:
        return Response({"error": "Book not found"}, status=status.HTTP_404_NOT_FOUND)

    if not request.user.is_superuser:
        return Response({"error": "Admin only"}, status=status.HTTP_403_FORBIDDEN)

    if request.method == 'PATCH':
        serializer = BookSerializer(book, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    elif request.method == 'DELETE':
        book.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


# === GROUPS ===

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_groups(request):
    """Get groups the user belongs to."""
    groups = ReadingGroup.objects.filter(members=request.user)
    serializer = GroupSerializer(groups, many=True)
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_groups_for_book(request, book_id):
    """Get all groups for a book with join status."""
    try:
        book = Book.objects.get(id=book_id)
    except Book.DoesNotExist:
        return Response({"error": "Book not found"}, status=status.HTTP_404_NOT_FOUND)

    groups = ReadingGroup.objects.filter(book=book)
    user = request.user
    result = []

    for group in groups:
        members = group.members.all()
        member_count = members.count()
        is_full = member_count >= group.max_members
        can_join = not is_full and user not in members

        result.append({
            "id": group.id,
            "name": group.name,
            "start_date": group.start_date,
            "end_date": group.end_date,
            "member_count": member_count,
            "max_members": group.max_members,
            "is_full": is_full,
            "can_join": can_join,
        })

    return Response(result)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_or_join_group(request, book_id):
    """Create or join a group for a book."""
    try:
        book = Book.objects.get(id=book_id)
    except Book.DoesNotExist:
        return Response({"error": "Book not found"}, status=status.HTTP_404_NOT_FOUND)

    group_name = request.data.get('name')
    if not group_name:
        return Response({"error": "Group name is required"}, status=status.HTTP_400_BAD_REQUEST)

    with transaction.atomic():
        group, created = ReadingGroup.objects.get_or_create(
            book=book,
            name=group_name,
            defaults={
                'reading_goals': request.data.get('reading_goals', ''),
                'start_date': request.data.get('start_date'),
                'end_date': request.data.get('end_date'),
                'max_members': 8,  # Default max size
            }
        )
        if request.user in group.members.all():
            return Response({"error": "You are already in this group"}, status=status.HTTP_400_BAD_REQUEST)
        group.members.add(request.user)
        serializer = GroupSerializer(group)
        return Response(serializer.data, status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)


# === CHAPTERS ===

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_group_chapters(request, group_id):
    """Get all chapters for a group."""
    try:
        group = ReadingGroup.objects.get(id=group_id)
    except ReadingGroup.DoesNotExist:
        return Response({"error": "Group not found"}, status=status.HTTP_404_NOT_FOUND)

    if request.user not in group.members.all():
        return Response({"error": "Not a group member"}, status=status.HTTP_403_FORBIDDEN)

    chapters = group.chapters.all()
    serializer = ChapterSerializer(chapters, many=True, context={'request': request})
    return Response(serializer.data)


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def mark_chapter_as_read(request, chapter_id):
    """Toggle chapter completion status."""
    try:
        chapter = Chapter.objects.get(id=chapter_id)
    except Chapter.DoesNotExist:
        return Response({"error": "Chapter not found"}, status=status.HTTP_404_NOT_FOUND)

    if request.user not in chapter.group.members.all():
        return Response({"error": "Not a group member"}, status=status.HTTP_403_FORBIDDEN)

    progress, _ = ChapterProgress.objects.get_or_create(user=request.user, chapter=chapter)
    progress.is_completed = not progress.is_completed
    if progress.is_completed:
        progress.completed_at = timezone.now()
    else:
        progress.completed_at = None
    progress.save()

    return Response({
        "message": f"Chapter marked as {'read' if progress.is_completed else 'unread'}",
        "is_completed": progress.is_completed
    })


# === DISCUSSIONS ===

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_chapter_discussions(request, chapter_id):
    """Get top-level discussion posts for a chapter."""
    try:
        chapter = Chapter.objects.get(id=chapter_id)
    except Chapter.DoesNotExist:
        return Response({"error": "Chapter not found"}, status=status.HTTP_404_NOT_FOUND)

    if request.user not in chapter.group.members.all():
        return Response({"error": "Not a group member"}, status=status.HTTP_403_FORBIDDEN)

    discussions = Discussion.objects.filter(chapter=chapter, parent=None).order_by('created_at')
    serializer = DiscussionSerializer(discussions, many=True, context={'request': request})
    return Response(serializer.data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_discussion_post(request):
    """Create a new discussion post or reply."""
    chapter_id = request.data.get('chapter_id')
    content = request.data.get('content')
    parent_id = request.data.get('parent_id')

    if not chapter_id or not content:
        return Response({"error": "chapter_id and content are required"}, status=status.HTTP_400_BAD_REQUEST)

    try:
        chapter = Chapter.objects.get(id=chapter_id)
    except Chapter.DoesNotExist:
        return Response({"error": "Chapter not found"}, status=status.HTTP_404_NOT_FOUND)

    if request.user not in chapter.group.members.all():
        return Response({"error": "Not a group member"}, status=status.HTTP_403_FORBIDDEN)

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
        parent=parent
    )
    serializer = DiscussionSerializer(discussion, context={'request': request})
    return Response(serializer.data, status=status.HTTP_201_CREATED)


# === DASHBOARD ===

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_user_progress(request):
    """Get user's reading progress across all groups."""
    groups = ReadingGroup.objects.filter(members=request.user)
    data = []

    for group in groups:
        chapters = group.chapters.all()
        total = chapters.count()
        completed = ChapterProgress.objects.filter(
            user=request.user,
            chapter__in=chapters,
            is_completed=True
        ).count()
        percentage = (completed / total * 100) if total > 0 else 0

        data.append({
            "group_id": group.id,
            "group_name": group.name,
            "book": BookSerializer(group.book).data,
            "total_chapters": total,
            "completed_chapters": completed,
            "progress_percentage": round(percentage, 2)
        })

    return Response(data)