# bookclub/serializers.py
from django.contrib.auth.models import User
from rest_framework import serializers 
from .models import Book, ReadingGroup, Chapter, Discussion, ChapterProgress


class BookSerializer(serializers.ModelSerializer):
    class Meta:
        model = Book
        fields = ['id', 'title', 'author', 'genre', 'description', 'total_chapters']

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username']

class GroupSerializer(serializers.ModelSerializer):
    book = BookSerializer(read_only=True)
    members = UserSerializer(many=True, read_only=True)
    class Meta:
        model = ReadingGroup
        fields = '__all__'

class ChapterSerializer(serializers.ModelSerializer):
    is_completed = serializers.SerializerMethodField()
    class Meta:
        model = Chapter
        fields = '__all__'
    
    def get_is_completed(self, obj):
        user = self.context['request'].user
        try:
            progress = ChapterProgress.objects.get(user=user, chapter=obj)
            return progress.is_completed
        except ChapterProgress.DoesNotExist:
            return False

class DiscussionSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    replies = serializers.SerializerMethodField()
    
    class Meta:
        model = Discussion
        fields = ['id', 'chapter', 'user', 'content', 'parent', 'created_at', 'replies']
    
    def get_replies(self, obj):
        replies = obj.replies.all().order_by('created_at')
        return DiscussionSerializer(replies, many=True, context=self.context).data