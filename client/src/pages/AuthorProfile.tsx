import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Globe, Github, Twitter, Calendar, BookOpen, Eye, User as UserIcon } from 'lucide-react';
import { api } from '../services/api';
import { Post } from '../types';
import { ArticleCard } from '../components/article/ArticleCard';

export const AuthorProfile: React.FC = () => {
  const { username } = useParams<{ username: string }>();

  const { data, isLoading, error } = useQuery({
    queryKey: ['author', username],
    queryFn: async () => {
      const res = await api.get(`/users/authors/${username}`);
      return res.data.data;
    },
    enabled: !!username
  });

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 space-y-8 animate-pulse">
        <div className="h-48 bg-slate-100 dark:bg-slate-800 rounded-3xl" />
        <div className="h-64 bg-slate-100 dark:bg-slate-800 rounded-2xl" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Author Profile Not Found</h2>
        <Link to="/articles" className="text-sm text-brand-600 font-semibold hover:underline">
          Return to Articles Archive
        </Link>
      </div>
    );
  }

  const { author, posts } = data;

  const joinedDate = author.createdAt
    ? new Date(author.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
    : '';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Author Header Banner Card */}
      <div className="bg-white dark:bg-slate-900 p-8 sm:p-10 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-md flex flex-col md:flex-row items-center md:items-start gap-8">
        <img
          src={author.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${author.username}`}
          alt={author.name}
          className="w-28 h-28 sm:w-32 sm:h-32 rounded-full border-4 border-brand-500 object-cover flex-shrink-0 shadow-lg"
        />

        <div className="space-y-4 text-center md:text-left flex-grow">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-sans">
              {author.name}
            </h1>
            <p className="text-sm font-semibold text-brand-600 dark:text-brand-400">
              @{author.username} • <span className="uppercase text-xs font-bold text-slate-400">{author.role}</span>
            </p>
          </div>

          <p className="text-slate-600 dark:text-slate-300 text-sm max-w-2xl leading-relaxed">
            {author.bio || 'Contributing author and technical thinker at Axelith Insights.'}
          </p>

          {/* Stats Bar */}
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-6 text-xs text-slate-500 pt-2 border-t border-slate-100 dark:border-slate-800">
            <span className="flex items-center space-x-1.5 font-medium">
              <BookOpen className="w-4 h-4 text-brand-600" />
              <span>{author.postsCount} Published Articles</span>
            </span>
            <span className="flex items-center space-x-1.5 font-medium">
              <Eye className="w-4 h-4 text-indigo-500" />
              <span>{author.totalViews.toLocaleString()} Total Reads</span>
            </span>
            <span className="flex items-center space-x-1.5 font-medium">
              <Calendar className="w-4 h-4 text-slate-400" />
              <span>Joined {joinedDate}</span>
            </span>
          </div>

          {/* Social Links */}
          <div className="flex items-center justify-center md:justify-start space-x-4 pt-2">
            {author.website && (
              <a href={author.website} target="_blank" rel="noreferrer" className="text-slate-500 hover:text-brand-600 transition-colors">
                <Globe className="w-4 h-4" />
              </a>
            )}
            {author.github && (
              <a href={author.github} target="_blank" rel="noreferrer" className="text-slate-500 hover:text-brand-600 transition-colors">
                <Github className="w-4 h-4" />
              </a>
            )}
            {author.twitter && (
              <a href={author.twitter} target="_blank" rel="noreferrer" className="text-slate-500 hover:text-brand-600 transition-colors">
                <Twitter className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Published Articles Stream */}
      <div className="space-y-6">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center space-x-2 border-b border-slate-200 dark:border-slate-800 pb-3">
          <BookOpen className="w-5 h-5 text-brand-600" />
          <span>Articles by {author.name}</span>
        </h2>

        {posts.length === 0 ? (
          <p className="text-slate-500 text-sm italic py-8">No articles published yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {posts.map((post: Post) => (
              <ArticleCard key={post.id} post={{ ...post, author }} variant="standard" />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
