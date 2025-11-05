


from django.urls import path
from . import views

urlpatterns = [
    # === AUTH (Session-based, no JWT) ===
    path("api/auth/register/", views.register, name="register"),
    path("api/auth/login/", views.login_view, name="login"),
    path("api/auth/logout/", views.logout_view, name="logout"),

    # === BOOKS ===
    path("books/", views.get_books, name="get_books"),  # Search/filter books
    path("books/<int:book_id>/", views.get_book_by_id, name="get_book_by_id"),

    # === GROUPS ===
    path("api/groups/", views.get_groups, name="get_groups"),  # User's groups
    path(
        "groups/create/<int:book_id>/",
        views.create_or_join_group,
        name="create_or_join_group",
    ),
    path("users/search/", views.search_users, name="search_users"),
    path("api/notifications/", views.get_notifications, name="get_notifications"),

    # === ADMIN (CRUD for Books) ===
    path("api/admin/books/", views.create_book, name="create_book"),  # POST
    path(
        "api/admin/books/<int:book_id>/",
        views.book_detail,
        name="book_detail",
    ),  # PATCH/DELETE

    # === CHAPTERS ===
    path(
        "api/groups/<int:group_id>/chapters/",
        views.get_group_chapters,
        name="get_group_chapters",
    ),
    path(
        "api/chapters/<int:chapter_id>/mark-read/",
        views.mark_chapter_as_read,
        name="mark_chapter_as_read",
    ),

    # === DISCUSSIONS ===
    path(
        "api/discussions/chapter/<int:chapter_id>/",
        views.get_chapter_discussions,
        name="get_chapter_discussions",
    ),
    path("api/discussions/", views.create_discussion_post, name="create_discussion_post"),

    # === PROGRESS ===
    path("api/progress/", views.get_user_progress, name="get_user_progress"),
]
