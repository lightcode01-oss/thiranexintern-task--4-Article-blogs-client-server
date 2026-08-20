import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MessageSquare, Send, LogIn } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { Comment } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { CommentItem } from './CommentItem';

interface CommentSectionProps {
  postId: string;
}

export const CommentSection: React.FC<CommentSectionProps> = ({ postId }) => {
  const { isAuthenticated, user } = useAuth();
  const queryClient = useQueryClient();
  const [newCommentText, setNewCommentText] = useState('');
  const [error, setError] = useState('');

  // Fetch comments
  const { data: comments = [], isLoading } = useQuery<Comment[]>({
    queryKey: ['comments', postId],
    queryFn: async () => {
      const res = await api.get(`/comments/post/${postId}`);
      return res.data.data;
    }
  });

  // Post new top-level comment
  const postCommentMutation = useMutation({
    mutationFn: async ({ content, parentId }: { content: string; parentId?: string }) => {
      const res = await api.post(`/comments/post/${postId}`, { content, parentId });
      return res.data;
    },
    onSuccess: () => {
      setNewCommentText('');
      setError('');
      queryClient.invalidateQueries({ queryKey: ['comments', postId] });
      queryClient.invalidateQueries({ queryKey: ['post'] });
    },
    onError: (err: any) => {
      setError(err.response?.data?.message || 'Failed to post comment');
    }
  });

  // Delete comment
  const deleteCommentMutation = useMutation({
    mutationFn: async (commentId: string) => {
      await api.delete(`/comments/${commentId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', postId] });
      queryClient.invalidateQueries({ queryKey: ['post'] });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;
    postCommentMutation.mutate({ content: newCommentText.trim() });
  };

  const handleReplySubmit = async (parentId: string, content: string) => {
    await postCommentMutation.mutateAsync({ content, parentId });
  };

  return (
    <section className="space-y-8 pt-8 border-t border-slate-200 dark:border-slate-800">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center space-x-2">
          <MessageSquare className="w-5 h-5 text-brand-600" />
          <span>Discussion ({comments.length})</span>
        </h3>
      </div>

      {/* New Comment Input Box */}
      {isAuthenticated ? (
        <form onSubmit={handleSubmit} className="space-y-3 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center space-x-3">
            <img
              src={user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.username}`}
              alt={user?.name}
              className="w-8 h-8 rounded-full border border-brand-500"
            />
            <span className="text-sm font-semibold text-slate-900 dark:text-white">
              Comment as {user?.name}
            </span>
          </div>

          <textarea
            value={newCommentText}
            onChange={(e) => setNewCommentText(e.target.value)}
            placeholder="Share your technical perspective or ask a question..."
            rows={3}
            className="w-full p-3 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none text-slate-900 dark:text-white"
          />

          {error && <p className="text-xs text-red-500">{error}</p>}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={postCommentMutation.isPending || !newCommentText.trim()}
              className="flex items-center space-x-2 px-4 py-2 bg-brand-600 text-white font-medium text-sm rounded-lg hover:bg-brand-700 transition-colors shadow-sm disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              <span>{postCommentMutation.isPending ? 'Posting...' : 'Post Comment'}</span>
            </button>
          </div>
        </form>
      ) : (
        <div className="bg-brand-50/50 dark:bg-brand-950/20 border border-brand-200 dark:border-brand-900 p-6 rounded-2xl text-center space-y-3">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Join the conversation with engineering peers.
          </p>
          <Link
            to="/login"
            className="inline-flex items-center space-x-2 px-4 py-2 bg-brand-600 text-white rounded-lg font-medium text-sm hover:bg-brand-700 transition-colors"
          >
            <LogIn className="w-4 h-4" />
            <span>Sign in to Comment</span>
          </Link>
        </div>
      )}

      {/* Comments List */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div key={n} className="h-24 bg-slate-100 dark:bg-slate-800 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : comments.length === 0 ? (
        <p className="text-center text-sm text-slate-500 py-6">
          No comments yet. Be the first to start the discussion!
        </p>
      ) : (
        <div className="space-y-4">
          {comments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              onDelete={(id) => deleteCommentMutation.mutate(id)}
              onReplySubmit={handleReplySubmit}
            />
          ))}
        </div>
      )}
    </section>
  );
};
