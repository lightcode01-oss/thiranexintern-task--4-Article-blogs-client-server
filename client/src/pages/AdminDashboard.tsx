import React from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ShieldCheck, Users, FileText, MessageSquare, Layers, Eye, AlertCircle } from 'lucide-react';
import { api } from '../services/api';

export const AdminDashboard: React.FC = () => {
  const location = useLocation();

  const { data: analytics, isLoading } = useQuery({
    queryKey: ['admin-analytics'],
    queryFn: async () => {
      const res = await api.get('/analytics/admin');
      return res.data.data;
    }
  });

  const stats = analytics?.stats || {
    totalUsers: 0,
    totalAuthors: 0,
    totalPosts: 0,
    publishedPosts: 0,
    draftPosts: 0,
    totalComments: 0,
    pendingComments: 0,
    totalViews: 0,
    totalCategories: 0
  };

  const navItems = [
    { label: 'Overview', path: '/admin', icon: ShieldCheck, exact: true },
    { label: 'Posts Management', path: '/admin/posts', icon: FileText },
    { label: 'Users & Roles', path: '/admin/users', icon: Users },
    { label: 'Comment Moderation', path: '/admin/comments', icon: MessageSquare, badge: stats.pendingComments },
    { label: 'Category Topics', path: '/admin/categories', icon: Layers }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Admin Title */}
      <div className="flex items-center space-x-3 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div className="p-2.5 bg-emerald-500/10 rounded-xl text-emerald-600 dark:text-emerald-400">
          <ShieldCheck className="w-7 h-7" />
        </div>
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-sans">
            Axelith Administrative Console
          </h1>
          <p className="text-xs text-slate-500">Platform management, content moderation, and user authorization controls.</p>
        </div>
      </div>

      {/* Admin Subnav */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-2 border-b border-slate-200 dark:border-slate-800">
        {navItems.map((item) => {
          const isActive = item.exact
            ? location.pathname === item.path
            : location.pathname.startsWith(item.path);
          const Icon = item.icon;

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-sm'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
              {item.badge !== undefined && item.badge > 0 && (
                <span className="px-1.5 py-0.5 bg-amber-500 text-white text-[10px] font-bold rounded-full">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </div>

      {/* Main Admin Overview Content if at /admin root */}
      {location.pathname === '/admin' ? (
        <div className="space-y-8">
          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-xs font-bold uppercase tracking-wider">Total Users</span>
                <Users className="w-4 h-4 text-brand-500" />
              </div>
              <p className="text-3xl font-black text-slate-900 dark:text-white">{stats.totalUsers}</p>
              <p className="text-[11px] text-slate-500">{stats.totalAuthors} Author accounts</p>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-xs font-bold uppercase tracking-wider">Total Articles</span>
                <FileText className="w-4 h-4 text-emerald-500" />
              </div>
              <p className="text-3xl font-black text-slate-900 dark:text-white">{stats.totalPosts}</p>
              <p className="text-[11px] text-slate-500">{stats.publishedPosts} Published / {stats.draftPosts} Drafts</p>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-xs font-bold uppercase tracking-wider">Comments</span>
                <MessageSquare className="w-4 h-4 text-blue-500" />
              </div>
              <p className="text-3xl font-black text-slate-900 dark:text-white">{stats.totalComments}</p>
              <p className="text-[11px] text-amber-500 font-semibold">{stats.pendingComments} Pending moderation</p>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-xs font-bold uppercase tracking-wider">Platform Reads</span>
                <Eye className="w-4 h-4 text-purple-500" />
              </div>
              <p className="text-3xl font-black text-slate-900 dark:text-white">{stats.totalViews.toLocaleString()}</p>
              <p className="text-[11px] text-slate-500">{stats.totalCategories} Active Category topics</p>
            </div>
          </div>

          {/* Quick Action Modules */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Link
              to="/admin/comments"
              className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:border-brand-500 transition-all group space-y-3"
            >
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center font-bold">
                <MessageSquare className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-brand-600 transition-colors">
                Moderate Pending Comments
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Review reader discussions, approve flagged comments, or mark spam entries.
              </p>
            </Link>

            <Link
              to="/admin/users"
              className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:border-brand-500 transition-all group space-y-3"
            >
              <div className="w-10 h-10 rounded-xl bg-brand-500/10 text-brand-600 flex items-center justify-center font-bold">
                <Users className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-brand-600 transition-colors">
                Manage User Privileges
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Promote users to Author status or suspend accounts violating platform guidelines.
              </p>
            </Link>

            <Link
              to="/admin/categories"
              className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:border-brand-500 transition-all group space-y-3"
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center font-bold">
                <Layers className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-brand-600 transition-colors">
                Edit Publication Topics
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Create new editorial categories or update category descriptions and banner images.
              </p>
            </Link>
          </div>
        </div>
      ) : (
        <Outlet />
      )}
    </div>
  );
};
