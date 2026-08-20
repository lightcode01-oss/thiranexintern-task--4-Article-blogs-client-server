import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { PenSquare, Send, Save, ArrowLeft, ImageIcon } from 'lucide-react';
import { api } from '../services/api';
import { Category, Post } from '../types';
import { MarkdownEditor } from '../components/editor/MarkdownEditor';

export const EditArticle: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [content, setContent] = useState('');
  const [status, setStatus] = useState<'DRAFT' | 'PUBLISHED'>('DRAFT');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Fetch Categories
  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await api.get('/categories');
      return res.data.data;
    }
  });

  // Fetch Existing Post
  const { data: post, isLoading } = useQuery<Post>({
    queryKey: ['post-edit', id],
    queryFn: async () => {
      const res = await api.get(`/posts/${id}`);
      return res.data.data;
    },
    enabled: !!id
  });

  useEffect(() => {
    if (post) {
      setTitle(post.title);
      setSlug(post.slug);
      setExcerpt(post.excerpt);
      setCoverImage(post.coverImage || '');
      setCategoryId(post.category?.id || '');
      setTagsInput(post.tags ? post.tags.map(t => t.name).join(', ') : '');
      setContent(post.content);
      setStatus(post.status);
    }
  }, [post]);

  const handleSave = async (targetStatus: 'DRAFT' | 'PUBLISHED') => {
    if (!title || !excerpt || !content || !categoryId) {
      setError('Title, excerpt, content, and category are required.');
      return;
    }

    setLoading(true);
    setError('');

    const tagsArr = tagsInput.split(',').map((t) => t.trim()).filter(Boolean);

    try {
      const res = await api.put(`/posts/${id}`, {
        title,
        excerpt,
        content,
        coverImage,
        categoryId,
        tags: tagsArr,
        status: targetStatus
      });

      if (targetStatus === 'PUBLISHED') {
        navigate(`/articles/${res.data.data.slug}`);
      } else {
        navigate('/dashboard');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update article');
    } finally {
      setLoading(false);
    }
  };

  if (isLoading) {
    return <div className="max-w-5xl mx-auto p-12 animate-pulse text-center">Loading article details...</div>;
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
        <div className="flex items-center space-x-3">
          <button onClick={() => navigate(-1)} className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white font-sans flex items-center space-x-2">
            <PenSquare className="w-6 h-6 text-brand-600" />
            <span>Edit Article</span>
          </h1>
        </div>

        <div className="flex items-center space-x-3">
          <button
            type="button"
            disabled={loading}
            onClick={() => handleSave('DRAFT')}
            className="flex items-center space-x-1.5 px-4 py-2 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-xl font-semibold text-xs hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>Save as Draft</span>
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => handleSave('PUBLISHED')}
            className="flex items-center space-x-1.5 px-5 py-2 bg-brand-600 hover:bg-brand-500 text-white rounded-xl font-semibold text-xs shadow-md transition-colors disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            <span>{status === 'PUBLISHED' ? 'Update Article' : 'Publish Article'}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-xl text-red-600 dark:text-red-400 text-xs font-semibold">
          {error}
        </div>
      )}

      <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-md space-y-6">
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Article Title</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-4 py-3 text-lg font-bold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">URL Slug</label>
            <input
              type="text"
              disabled
              value={slug}
              className="w-full px-3.5 py-2 text-xs font-mono bg-slate-100 dark:bg-slate-800 text-slate-500 border border-slate-200 dark:border-slate-700 rounded-xl cursor-not-allowed"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Category Topic</label>
            <select
              required
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full px-3.5 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
            >
              <option value="">Select Category...</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Subtitle / Excerpt</label>
          <textarea
            required
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            rows={2}
            className="w-full p-3 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center space-x-1">
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Cover Image URL</span>
            </label>
            <input
              type="url"
              value={coverImage}
              onChange={(e) => setCoverImage(e.target.value)}
              className="w-full px-3.5 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Tags (Comma-separated)</label>
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              className="w-full px-3.5 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
            />
          </div>
        </div>

        <div className="space-y-2 pt-2">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Article Content</label>
          <MarkdownEditor value={content} onChange={setContent} minHeight="450px" />
        </div>
      </div>
    </div>
  );
};
