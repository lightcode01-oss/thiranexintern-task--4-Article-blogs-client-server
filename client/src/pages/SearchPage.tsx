import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Search, Sparkles } from 'lucide-react';
import { api } from '../services/api';
import { Post } from '../types';
import { ArticleCard } from '../components/article/ArticleCard';

export const SearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQuery);

  const { data: searchResults, isLoading } = useQuery({
    queryKey: ['search', initialQuery],
    queryFn: async () => {
      if (!initialQuery.trim()) return { posts: [], pagination: { total: 0 } };
      const res = await api.get(`/posts?search=${encodeURIComponent(initialQuery)}&status=PUBLISHED`);
      return res.data.data;
    },
    enabled: !!initialQuery
  });

  const posts: Post[] = searchResults?.posts || [];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      setSearchParams({ q: query.trim() });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      {/* Search Header */}
      <div className="max-w-3xl mx-auto text-center space-y-6">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white font-sans">
          Search Axelith Insights
        </h1>

        <form onSubmit={handleSearch} className="relative">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title, topic, author, or code concept..."
            className="w-full pl-12 pr-28 py-3.5 text-base bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-full shadow-md focus:ring-2 focus:ring-brand-500 focus:outline-none text-slate-900 dark:text-white"
          />
          <Search className="w-5 h-5 text-slate-400 absolute left-4 top-4" />
          <button
            type="submit"
            className="absolute right-2 top-2 bottom-2 px-5 bg-brand-600 hover:bg-brand-500 text-white font-semibold text-sm rounded-full transition-colors"
          >
            Search
          </button>
        </form>

        {initialQuery && (
          <p className="text-sm text-slate-500">
            Showing search results for <span className="font-semibold text-brand-600">"{initialQuery}"</span> ({posts.length} articles found)
          </p>
        )}
      </div>

      {/* Results Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-80 bg-slate-100 dark:bg-slate-800 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : posts.length === 0 && initialQuery ? (
        <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
          <p className="text-lg font-semibold text-slate-800 dark:text-slate-200">No matching articles found</p>
          <p className="text-sm text-slate-500">Try searching for keywords like "AI", "React", "TypeScript", or "Security".</p>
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
