import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Layers, ArrowLeft } from 'lucide-react';
import { api } from '../services/api';
import { Category, Post } from '../types';
import { ArticleCard } from '../components/article/ArticleCard';

export const CategoryPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();

  const { data: category } = useQuery<Category>({
    queryKey: ['category', slug],
    queryFn: async () => {
      const res = await api.get(`/categories/${slug}`);
      return res.data.data;
    },
    enabled: !!slug
  });

  const { data: postsData, isLoading } = useQuery({
    queryKey: ['category-posts', slug],
    queryFn: async () => {
      const res = await api.get(`/posts?category=${slug}&status=PUBLISHED`);
      return res.data.data;
    },
    enabled: !!slug
  });

  const posts: Post[] = postsData?.posts || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div>
        <Link to="/articles" className="inline-flex items-center space-x-2 text-xs font-semibold text-slate-500 hover:text-brand-600">
          <ArrowLeft className="w-4 h-4" />
          <span>All Topics</span>
        </Link>
      </div>

      {/* Category Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-brand-950 to-slate-900 text-white p-8 sm:p-12 rounded-3xl border border-slate-800 shadow-xl space-y-4 relative overflow-hidden">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-brand-500/20 text-brand-300 text-xs font-bold uppercase tracking-wider">
          <Layers className="w-3.5 h-3.5" />
          <span>Category Topic</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black">{category?.name || slug}</h1>
        <p className="text-slate-300 max-w-2xl text-sm sm:text-base leading-relaxed">
          {category?.description || `Explore articles, architectural insights, and technical guides categorized under ${category?.name}.`}
        </p>
      </div>

      {/* Articles Stream */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-80 bg-slate-100 dark:bg-slate-800 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
          <p className="text-lg font-semibold text-slate-800 dark:text-slate-200">No articles in this topic yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {posts.map((post) => (
            <ArticleCard key={post.id} post={post} variant="standard" />
          ))}
        </div>
      )}
    </div>
  );
};
