import React, { useState } from 'react';
import { Reply, Trash2, ShieldAlert } from 'lucide-react';
import { Comment } from '../../types';
import { useAuth } from '../../context/AuthContext';

interface CommentItemProps {
  comment: Comment;
  onDelete: (id: string) => void;
  onReplySubmit: (parentId: string, content: string) => Promise<void>;
}

export const CommentItem: React.FC<CommentItemProps> = ({ comment, onDelete, onReplySubmit }) => {
  const { user, isAuthenticated } = useAuth();
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const formattedDate = new Date(comment.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  const canDelete = user?.id === comment.userId || user?.role === 'ADMIN';

  const handleReplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    setIsSubmitting(true);
    try {
      await onReplySubmit(comment.id, replyText.trim());
      setReplyText('');
      setShowReplyForm(false);
    } catch (err) {
      console.error('Failed to post reply:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="group space-y-3 bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200/80 dark:border-slate-800">
      <div className="flex items-start justify-between">
        <div className="flex items-center space-x-3">
          <img
            src={comment.user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${comment.user?.username}`}
            alt={comment.user?.name}
            className="w-9 h-9 rounded-full border border-slate-200 dark:border-slate-700 object-cover"
          />
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-sm font-semibold text-slate-900 dark:text-white">
                {comment.user?.name}
              </span>
              {comment.user?.role === 'AUTHOR' && (
                <span className="px-1.5 py-0.5 text-[10px] font-bold bg-brand-100 text-brand-700 dark:bg-brand-950 dark:text-brand-300 rounded">
                  Author
                </span>
              )}
              {comment.user?.role === 'ADMIN' && (
                <span className="px-1.5 py-0.5 text-[10px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 rounded">
                  Admin
                </span>
              )}
            </div>
            <span className="text-xs text-slate-400">@{comment.user?.username} • {formattedDate}</span>
          </div>
        </div>

        {canDelete && (
          <button
            onClick={() => onDelete(comment.id)}
            className="text-slate-400 hover:text-red-600 transition-colors p-1"
            title="Delete comment"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed pl-12">
        {comment.content}
      </p>

      {/* Comment Actions */}
      <div className="flex items-center space-x-4 pl-12 text-xs text-slate-500">
        {isAuthenticated && !comment.parentId && (
          <button
            onClick={() => setShowReplyForm(!showReplyForm)}
            className="flex items-center space-x-1 hover:text-brand-600 font-medium transition-colors"
          >
            <Reply className="w-3.5 h-3.5" />
            <span>Reply</span>
          </button>
        )}
      </div>

      {/* Reply Form Input */}
      {showReplyForm && (
        <form onSubmit={handleReplySubmit} className="pl-12 pt-2 space-y-2">
          <textarea
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder={`Replying to @${comment.user?.username}...`}
            rows={2}
            className="w-full p-2.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-brand-500 focus:outline-none"
          />
          <div className="flex justify-end space-x-2">
            <button
              type="button"
              onClick={() => setShowReplyForm(false)}
              className="px-3 py-1 text-xs text-slate-600 dark:text-slate-400 hover:bg-slate-100 rounded-md"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !replyText.trim()}
              className="px-3 py-1 text-xs bg-brand-600 text-white font-medium rounded-md hover:bg-brand-700 disabled:opacity-50"
            >
              Post Reply
            </button>
          </div>
        </form>
      )}

      {/* Render Nested Replies */}
      {comment.replies && comment.replies.length > 0 && (
        <div className="pl-8 pt-3 space-y-3 border-l-2 border-slate-100 dark:border-slate-800 ml-4">
          {comment.replies.map((reply) => (
            <CommentItem
              key={reply.id}
              comment={reply}
              onDelete={onDelete}
              onReplySubmit={onReplySubmit}
            />
          ))}
        </div>
      )}
    </div>
  );
};
