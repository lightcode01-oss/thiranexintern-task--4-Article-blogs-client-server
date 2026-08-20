import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import DOMPurify from 'dompurify';
import { Clock, Eye, Heart, Bookmark, ArrowLeft, Tag, Calendar, User as UserIcon } from 'lucide-react';
import { api } from '../services/api';
import { Post } from '../types';
import { useAuth } from '../context/AuthContext';
import { ReadingProgress } from '../components/article/ReadingProgress';
import { TableOfContents } from '../components/article/TableOfContents';
import { ShareButtons } from '../components/article/ShareButtons';
import { CommentSection } from '../components/comments/CommentSection';

export const ArticleDetail: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  const { data: post, isLoading, error } = useQuery<Post>({
    queryKey: ['post', slug],
    queryFn: async () => {
      const res = await api.get(`/posts/slug/${slug}`);
      return res.data.data;
    },
    enabled: !!slug
  });

  const [isLiked, setIsLiked] = useState<boolean | undefined>(undefined);
  const [likesCount, setLikesCount] = useState<number | undefined>(undefined);
  const [isBookmarked, setIsBookmarked] = useState<boolean | undefined>(undefined);

  const currentLiked = isLiked !== undefined ? isLiked : post?.isLiked || false;
  const currentLikesCount = likesCount !== undefined ? likesCount : post?.likesCount || 0;
  const currentBookmarked = isBookmarked !== undefined ? isBookmarked : post?.isBookmarked || false;

  const likeMutation = useMutation({
    mutationFn: async () => {
      if (!post) return;
      const res = await api.post(`/posts/${post.id}/like`);
      return res.data.data;
    },
    onSuccess: (data) => {
      if (data) {
        setIsLiked(data.isLiked);
        setLikesCount(data.likesCount);
      }
    }
  });

  const bookmarkMutation = useMutation({
    mutationFn: async () => {
      if (!post) return;
      const res = await api.post(`/posts/${post.id}/bookmark`);
      return res.data.data;
    },
    onSuccess: (data) => {
      if (data) {
        setIsBookmarked(data.isBookmarked);
      }
    }
  });

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 space-y-8 animate-pulse">
        <div className="h-6 w-32 bg-slate-200 dark:bg-slate-800 rounded-full" />
        <div className="h-12 w-full bg-slate-200 dark:bg-slate-800 rounded-xl" />
        <div className="h-80 w-full bg-slate-200 dark:bg-slate-800 rounded-2xl" />
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Article Not Found</h2>
        <p className="text-sm text-slate-500">The article you requested might have been moved or removed.</p>
        <Link to="/articles" className="inline-flex items-center space-x-2 text-sm text-brand-600 font-semibold hover:underline">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Articles Archive</span>
        </Link>
      </div>
    );
  }

  const formattedDate = post.publishedAt || post.createdAt
    ? new Date(post.publishedAt || post.createdAt).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
      })
    : '';

  return (
    <>
      <ReadingProgress />

      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        {/* Back Link */}
        <div>
          <Link
            to="/articles"
            className="inline-flex items-center space-x-2 text-xs font-semibold text-slate-500 hover:text-brand-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Articles</span>
          </Link>
        </div>

        {/* Header Metadata */}
        <header className="space-y-6">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <Link
              to={`/categories/${post.category?.slug}`}
              className="px-3 py-1 bg-brand-100 text-brand-700 dark:bg-brand-950 dark:text-brand-300 font-bold uppercase tracking-wider rounded-full hover:bg-brand-200 transition-colors"
            >
              {post.category?.name}
            </Link>
            <span className="text-slate-400">•</span>
            <span className="flex items-center space-x-1 text-slate-500 dark:text-slate-400">
              <Calendar className="w-3.5 h-3.5" />
              <span>Published {formattedDate}</span>
            </span>
            <span className="text-slate-400">•</span>
            <span className="flex items-center space-x-1 text-slate-500 dark:text-slate-400">
              <Clock className="w-3.5 h-3.5" />
              <span>{post.readingTime} min read</span>
            </span>
            <span className="text-slate-400">•</span>
            <span className="flex items-center space-x-1 text-slate-500 dark:text-slate-400">
              <Eye className="w-3.5 h-3.5" />
              <span>{post.views} views</span>
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight leading-tight font-sans">
            {post.title}
          </h1>

          <p className="text-lg sm:text-xl text-slate-600 dark:text-slate-300 font-normal leading-relaxed italic border-l-2 border-brand-500 pl-4 py-1">
            {post.excerpt}
          </p>

          {/* Author Card & Action Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-4 border-y border-slate-200 dark:border-slate-800">
            <Link to={`/authors/${post.author?.username}`} className="flex items-center space-x-3 group">
              <img
                src={post.author?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${post.author?.username}`}
                alt={post.author?.name}
                className="w-12 h-12 rounded-full border-2 border-brand-500 object-cover"
              />
              <div>
                <p className="font-semibold text-slate-900 dark:text-white group-hover:text-brand-600 transition-colors">
                  {post.author?.name}
                </p>
                <p className="text-xs text-slate-500">@{post.author?.username}</p>
              </div>
            </Link>

            <div className="flex items-center space-x-4">
              <ShareButtons title={post.title} />

              <div className="flex items-center space-x-2 border-l border-slate-200 dark:border-slate-800 pl-4">
                <button
                  onClick={() => isAuthenticated && likeMutation.mutate()}
                  className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                    currentLiked
                      ? 'bg-red-50 text-red-600 border-red-200 dark:bg-red-950/40 dark:border-red-900'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-red-400'
                  }`}
                  title={isAuthenticated ? 'Like article' : 'Sign in to like'}
                >
                  <Heart className={`w-4 h-4 ${currentLiked ? 'fill-current text-red-500' : ''}`} />
                  <span>{currentLikesCount}</span>
                </button>

                <button
                  onClick={() => isAuthenticated && bookmarkMutation.mutate()}
                  className={`p-2 rounded-full border transition-all ${
                    currentBookmarked
                      ? 'bg-brand-50 text-brand-600 border-brand-200 dark:bg-brand-950/40 dark:border-brand-900'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-brand-500'
                  }`}
                  title={isAuthenticated ? 'Bookmark article' : 'Sign in to bookmark'}
                >
                  <Bookmark className={`w-4 h-4 ${currentBookmarked ? 'fill-current text-brand-600' : ''}`} />
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Cover Image */}
        {post.coverImage && (
          <div className="rounded-2xl overflow-hidden shadow-lg border border-slate-200 dark:border-slate-800 max-h-[500px]">
            <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover" />
          </div>
        )}

        {/* Table of Contents */}
        <TableOfContents content={post.content} />

        {/* Article Body Content */}
        <div
          className="prose-editorial"
          dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(post.content) }}
        />

        {/* Tags Footer */}
        {post.tags && post.tags.length > 0 && (
          <div className="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center space-x-1.5">
              <Tag className="w-3.5 h-3.5" />
              <span>Article Tags</span>
            </h4>
            <div className="flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <span
                  key={tag.id}
                  className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs rounded-lg font-medium"
                >
                  #{tag.name}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Author Bio Box */}
        {post.author && (
          <div className="bg-slate-100/80 dark:bg-slate-900/80 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-start space-x-4">
            <img
              src={post.author.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${post.author.username}`}
              alt={post.author.name}
              className="w-14 h-14 rounded-full border-2 border-brand-500 object-cover flex-shrink-0"
            />
            <div className="space-y-2">
              <h4 className="text-base font-bold text-slate-900 dark:text-white">Written by {post.author.name}</h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {post.author.bio || 'Technical author and software architecture contributor at Axelith Insights.'}
              </p>
              <Link
                to={`/authors/${post.author.username}`}
                className="inline-block text-xs font-semibold text-brand-600 hover:underline"
              >
                View full author profile & articles →
              </Link>
            </div>
          </div>
        )}

        {/* Comments Section */}
        <CommentSection postId={post.id} />
      </article>
    </>
  );
};
