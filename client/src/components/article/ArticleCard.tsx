import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Eye, Heart, Bookmark, MessageSquare, ArrowUpRight } from 'lucide-react';
import { Post } from '../../types';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

interface ArticleCardProps {
  post: Post;
  variant?: 'featured' | 'standard' | 'horizontal';
}

export const ArticleCard: React.FC<ArticleCardProps> = ({ post, variant = 'standard' }) => {
  const { isAuthenticated } = useAuth();
  const [isLiked, setIsLiked] = useState(post.isLiked || false);
  const [likesCount, setLikesCount] = useState(post.likesCount || 0);
  const [isBookmarked, setIsBookmarked] = useState(post.isBookmarked || false);

  const formattedDate = post.publishedAt || post.createdAt
    ? new Date(post.publishedAt || post.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      })
    : '';

  const handleLikeToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) return;

    const prevLiked = isLiked;
    const prevCount = likesCount;

    setIsLiked(!prevLiked);
    setLikesCount(prevLiked ? prevCount - 1 : prevCount + 1);

    try {
      const res = await api.post(`/posts/${post.id}/like`);
      setIsLiked(res.data.data.isLiked);
      setLikesCount(res.data.data.likesCount);
    } catch (err) {
      setIsLiked(prevLiked);
      setLikesCount(prevCount);
    }
  };

  const handleBookmarkToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) return;

    const prevBookmark = isBookmarked;
    setIsBookmarked(!prevBookmark);

    try {
      const res = await api.post(`/posts/${post.id}/bookmark`);
      setIsBookmarked(res.data.data.isBookmarked);
    } catch (err) {
      setIsBookmarked(prevBookmark);
    }
  };

  if (variant === 'featured') {
    return (
      <div className="group relative bg-white dark:bg-slate-900 rounded-2xl overflow-hidden border border-slate-200/80 dark:border-slate-800 shadow-md hover:shadow-xl transition-all duration-300 grid grid-cols-1 lg:grid-cols-12 gap-0">
        <div className="lg:col-span-7 overflow-hidden h-72 lg:h-auto relative">
          <img
            src={post.coverImage || 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80'}
            alt={post.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute top-4 left-4">
            <span className="px-3 py-1 bg-brand-600/90 backdrop-blur-md text-white text-xs font-bold uppercase tracking-wider rounded-full shadow">
              {post.category?.name || 'Technology'}
            </span>
          </div>
        </div>

        <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center space-x-3 text-xs text-slate-500 dark:text-slate-400">
              <span className="flex items-center space-x-1">
                <Clock className="w-3.5 h-3.5" />
                <span>{post.readingTime || 5} min read</span>
              </span>
              <span>•</span>
              <span>{formattedDate}</span>
            </div>

            <Link to={`/articles/${post.slug}`} className="block group-hover:text-brand-600 transition-colors">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white leading-tight font-sans">
                {post.title}
              </h2>
            </Link>

            <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base line-clamp-3 leading-relaxed">
              {post.excerpt}
            </p>
          </div>

          <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between mt-6">
            <Link to={`/authors/${post.author?.username}`} className="flex items-center space-x-3 group/author">
              <img
                src={post.author?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${post.author?.username}`}
                alt={post.author?.name}
                className="w-10 h-10 rounded-full border border-slate-200 dark:border-slate-700 object-cover"
              />
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white group-hover/author:text-brand-600 transition-colors">
                  {post.author?.name}
                </p>
                <p className="text-xs text-slate-500">@{post.author?.username}</p>
              </div>
            </Link>

            <div className="flex items-center space-x-3 text-slate-400">
              <button
                onClick={handleLikeToggle}
                className={`flex items-center space-x-1 text-xs font-medium p-1.5 rounded-full hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors ${
                  isLiked ? 'text-red-500' : 'hover:text-red-500'
                }`}
              >
                <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
                <span>{likesCount}</span>
              </button>

              <button
                onClick={handleBookmarkToggle}
                className={`p-1.5 rounded-full hover:bg-brand-50 dark:hover:bg-brand-950/30 transition-colors ${
                  isBookmarked ? 'text-brand-600' : 'hover:text-brand-600'
                }`}
              >
                <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
              </button>

              <Link
                to={`/articles/${post.slug}`}
                className="p-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-full hover:bg-brand-600 hover:text-white transition-all shadow-sm"
              >
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'horizontal') {
    return (
      <div className="group flex flex-col sm:flex-row gap-4 bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 hover:border-brand-500/50 transition-all">
        <img
          src={post.coverImage || 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80'}
          alt={post.title}
          className="w-full sm:w-44 h-32 object-cover rounded-lg flex-shrink-0"
        />
        <div className="flex flex-col justify-between flex-grow">
          <div>
            <div className="flex items-center space-x-2 text-xs text-slate-500 mb-1.5">
              <span className="font-semibold text-brand-600 dark:text-brand-400">{post.category?.name}</span>
              <span>•</span>
              <span>{post.readingTime} min read</span>
            </div>
            <Link to={`/articles/${post.slug}`}>
              <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-brand-600 transition-colors line-clamp-2">
                {post.title}
              </h3>
            </Link>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100 dark:border-slate-800">
            <span>By {post.author?.name}</span>
            <div className="flex items-center space-x-3">
              <span className="flex items-center space-x-1">
                <Heart className="w-3.5 h-3.5 text-red-500" />
                <span>{likesCount}</span>
              </span>
              <span className="flex items-center space-x-1">
                <MessageSquare className="w-3.5 h-3.5" />
                <span>{post.commentsCount || 0}</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="group bg-white dark:bg-slate-900 rounded-2xl overflow-hidden border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col justify-between">
      <div>
        <div className="relative overflow-hidden h-48">
          <img
            src={post.coverImage || 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80'}
            alt={post.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute top-3 left-3">
            <span className="px-2.5 py-1 bg-white/90 dark:bg-slate-950/90 backdrop-blur-sm text-slate-900 dark:text-white text-[11px] font-bold uppercase tracking-wider rounded-md shadow-sm">
              {post.category?.name || 'General'}
            </span>
          </div>
        </div>

        <div className="p-5 space-y-3">
          <div className="flex items-center space-x-2 text-xs text-slate-500 dark:text-slate-400">
            <span>{formattedDate}</span>
            <span>•</span>
            <span className="flex items-center space-x-1">
              <Clock className="w-3 h-3" />
              <span>{post.readingTime} min read</span>
            </span>
          </div>

          <Link to={`/articles/${post.slug}`} className="block group-hover:text-brand-600 transition-colors">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white leading-snug line-clamp-2 font-sans">
              {post.title}
            </h3>
          </Link>

          <p className="text-slate-600 dark:text-slate-400 text-sm line-clamp-2 leading-relaxed">
            {post.excerpt}
          </p>
        </div>
      </div>

      <div className="p-5 pt-0">
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <Link to={`/authors/${post.author?.username}`} className="flex items-center space-x-2.5">
            <img
              src={post.author?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${post.author?.username}`}
              alt={post.author?.name}
              className="w-7 h-7 rounded-full border border-slate-200 dark:border-slate-700 object-cover"
            />
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 hover:text-brand-600 transition-colors truncate max-w-[110px]">
              {post.author?.name}
            </span>
          </Link>

          <div className="flex items-center space-x-2 text-slate-400 text-xs">
            <button
              onClick={handleLikeToggle}
              className={`flex items-center space-x-1 p-1 hover:text-red-500 transition-colors ${
                isLiked ? 'text-red-500' : ''
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-current' : ''}`} />
              <span>{likesCount}</span>
            </button>

            <button
              onClick={handleBookmarkToggle}
              className={`p-1 hover:text-brand-600 transition-colors ${
                isBookmarked ? 'text-brand-600' : ''
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
