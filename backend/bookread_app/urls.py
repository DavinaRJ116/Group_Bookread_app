


from django.urls import path
from . import views

urlpatterns = [
    # === AUTH (Session-based, no JWT) ===
    path("auth/register/", views.register, name="register"),
    path("auth/login/", views.login_view, name="login"),
    path("api/auth/logout/", views.logout_view, name="logout"),

    # === BOOKS ===
    # Public to authenticated users: search + filter
    # GET
     path('books/<int:book_id>/', views.book_detail, name='book_detail_public'),  # GET single book
     path('books/', views.book_list, name='book_list'), 

    # Admin-only CRUD (only for books)
    # path('api/admin/books/', views.create_book, name='create_book'),  # POST
    #path('api/admin/books/<int:book_id>/', views.book_detail, name='book_detail'),  # PATCH/DELETE
    
    # === GROUPS (User-only) ===
    path('groups/', views.get_groups, name='get_groups'),  # User's groups
    path('groups/book/<int:book_id>/', views.create_or_join_group, name='create_or_join_group'),
    path("groups/book/<int:book_id>/", views.get_groups_for_book),#--------

    # === CHAPTERS (User-only) ===
    path('api/groups/<int:group_id>/chapters/', views.get_group_chapters, name='get_group_chapters'),
    path('api/chapters/<int:chapter_id>/mark-read/', views.mark_chapter_as_read, name='mark_chapter_as_read'),
    
    # === DISCUSSIONS (User-only) ===
    path('api/discussions/chapter/<int:chapter_id>/', views.get_chapter_discussions, name='get_chapter_discussions'),
    path('api/discussions/', views.create_discussion_post, name='create_discussion_post'),
    
    # === PROGRESS ===
    path("api/progress/", views.get_user_progress, name="get_user_progress"),
]
