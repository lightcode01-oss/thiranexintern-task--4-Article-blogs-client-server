import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Sparkles, TrendingUp, ArrowRight, Layers, Flame, BookOpen } from 'lucide-react';
import { api } from '../services/api';
import { Post, Category } from '../types';
import { ArticleCard } from '../components/article/ArticleCard';

export const Home: React.FC = () => {
  // Fetch Published Articles
  const { data: postsData, isLoading: isPostsLoading } = useQuery({
    queryKey: ['home-posts'],
    queryFn: async () => {
      const res = await api.get('/posts?limit=12&status=PUBLISHED');
      return res.data.data;
    }
  });

  // Fetch Popular Articles
  const { data: popularData } = useQuery({
    queryKey: ['popular-posts'],
    queryFn: async () => {
      const res = await api.get('/posts?limit=4&sort=popular&status=PUBLISHED');
      return res.data.data;
    }
  });

  // Fetch Categories
  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await api.get('/categories');
      return res.data.data;
    }
  });

  const posts: Post[] = postsData?.posts || [];
  const popularPosts: Post[] = popularData?.posts || [];
  const featuredArticle = posts.length > 0 ? posts[0] : null;
  const latestArticles = posts.length > 1 ? posts.slice(1) : [];

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Header */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 text-white pt-20 pb-24 border-b border-slate-800">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-25" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-6">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/30 text-brand-400 text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>The Premier Tech Publication</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight font-sans max-w-4xl mx-auto leading-none">
            Ideas. Engineering. <span className="bg-gradient-to-r from-brand-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">Intelligence.</span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto font-normal leading-relaxed">
            Explore practical ideas, engineering insights, and perspectives shaping the future of technology and software architecture.
          </p>

          <div className="pt-4 flex items-center justify-center space-x-4">
            <Link
              to="/articles"
              className="px-6 py-3 bg-brand-600 hover:bg-brand-500 text-white rounded-full font-semibold shadow-lg hover:shadow-brand-500/25 transition-all flex items-center space-x-2 text-sm"
            >
              <BookOpen className="w-4 h-4" />
              <span>Explore All Articles</span>
            </Link>
            <Link
              to="/categories/ai-machine-learning"
              className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-full font-semibold border border-slate-700 transition-all text-sm"
            >
              Browse AI Research
            </Link>
          </div>
        </div>
      </section>

      {/* Category Pills Bar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center space-x-3 overflow-x-auto pb-3 scrollbar-none border-b border-slate-200 dark:border-slate-800">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center space-x-1 flex-shrink-0 mr-2">
            <Layers className="w-3.5 h-3.5" />
            <span>Topics:</span>
          </span>
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/categories/${cat.slug}`}
              className="px-4 py-1.5 rounded-full text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-brand-500 hover:text-brand-600 dark:hover:text-brand-400 transition-colors whitespace-nowrap shadow-sm"
            >
              {cat.name} ({cat.postsCount || 0})
            </Link>
          ))}
        </div>
      </section>

      {/* Main Content Layout */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Featured Article Banner */}
        {featuredArticle && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h2 className="text-sm font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400 flex items-center space-x-2">
                <Sparkles className="w-4 h-4" />
                <span>Featured Cover Story</span>
              </h2>
            </div>
            <ArticleCard post={featuredArticle} variant="featured" />
          </div>
        )}

        {/* Grid Section: Latest Articles & Popular Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Latest Articles Stream */}
          <div className="lg:col-span-8 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2">
                <BookOpen className="w-5 h-5 text-brand-600" />
                <span>Latest Editorial Articles</span>
              </h2>
              <Link to="/articles" className="text-xs font-semibold text-brand-600 hover:underline flex items-center space-x-1">
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {isPostsLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="h-80 bg-slate-100 dark:bg-slate-800 rounded-2xl animate-pulse" />
                ))}
              </div>
            ) : latestArticles.length === 0 ? (
              <p className="text-slate-500 italic py-8">No articles published yet.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {latestArticles.map((post) => (
                  <ArticleCard key={post.id} post={post} variant="standard" />
                ))}
              </div>
            )}
          </div>

          {/* Popular & Trending Sidebar */}
          <div className="lg:col-span-4 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2">
                <Flame className="w-5 h-5 text-amber-500" />
                <span>Trending & Popular</span>
              </h2>
            </div>

            <div className="space-y-4">
              {popularPosts.map((post) => (
                <ArticleCard key={post.id} post={post} variant="horizontal" />
              ))}
            </div>

            {/* Editorial Focus Box */}
            <div className="bg-gradient-to-br from-brand-900 to-indigo-950 p-6 rounded-2xl text-white space-y-4 shadow-lg border border-brand-800">
              <div className="w-8 h-8 rounded-lg bg-brand-500/20 border border-brand-400/30 flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-brand-300" />
              </div>
              <h3 className="text-lg font-extrabold tracking-tight">Become an Axelith Contributor</h3>
              <p className="text-xs text-brand-200 leading-relaxed">
                Share your architectural insights, technical case studies, and code benchmarks with thousands of software engineers.
              </p>
              <Link
                to="/register"
                className="inline-block w-full text-center py-2 bg-brand-500 hover:bg-brand-400 text-white font-semibold text-xs rounded-lg transition-colors shadow-sm"
              >
                Apply as Author
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
