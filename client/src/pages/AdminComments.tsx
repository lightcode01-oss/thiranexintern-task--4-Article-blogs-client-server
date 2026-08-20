import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Check, X, ShieldAlert, Trash2, Filter, MessageSquare } from 'lucide-react';
import { api } from '../services/api';
import { Comment } from '../types';

export const AdminComments: React.FC = () => {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('ALL');

  const { data: comments = [], isLoading } = useQuery<Comment[]>({
    queryKey: ['admin-comments', statusFilter],
    queryFn: async () => {
      const res = await api.get(`/comments/admin?status=${statusFilter}`);
      return res.data.data;
    }
  });

  const moderateMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      await api.patch(`/comments/${id}/moderate`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-comments'] });
      queryClient.invalidateQueries({ queryKey: ['admin-analytics'] });
    }
  });

  return (
    <div className="space-y-6">
      {/* Moderation Status Filter */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
        <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center space-x-2">
          <MessageSquare className="w-5 h-5 text-brand-600" />
          <span>Discussion Moderation Queue</span>
        </h2>

        <div className="flex items-center space-x-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="py-1.5 px-3 text-xs bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold"
          >
            <option value="ALL">All Statuses</option>
            <option value="PENDING">Pending Moderation</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
            <option value="SPAM">Flagged Spam</option>
          </select>
        </div>
      </div>

      {/* Comments List */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-md overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-xs text-slate-400 animate-pulse">Loading moderation queue...</div>
        ) : comments.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-400">No comments matching filter state.</div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {comments.map((comment) => (
              <div key={comment.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-2 max-w-2xl">
                  <div className="flex items-center space-x-3 text-xs">
                    <span className="font-bold text-slate-900 dark:text-white">{comment.user?.name}</span>
                    <span className="text-slate-400">@{comment.user?.username}</span>
                    <span>•</span>
                    <span className="text-slate-400">On article:</span>
                    <span className="font-semibold text-brand-600 truncate max-w-xs">{comment.post?.title}</span>
                  </div>

                  <p className="text-sm text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-100 dark:border-slate-800 font-sans">
                    {comment.content}
                  </p>

                  <div className="flex items-center space-x-2 text-[11px]">
                    <span className="text-slate-400">{new Date(comment.createdAt).toLocaleString()}</span>
                    <span>•</span>
                    <span
                      className={`font-bold px-2 py-0.5 rounded ${
                        comment.status === 'APPROVED'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : comment.status === 'PENDING'
                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                          : 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
                      }`}
                    >
                      {comment.status}
                    </span>
                  </div>
                </div>

                <div className="flex items-center space-x-2 self-end md:self-center">
                  {comment.status !== 'APPROVED' && (
                    <button
                      onClick={() => moderateMutation.mutate({ id: comment.id, status: 'APPROVED' })}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold flex items-center space-x-1 shadow-sm"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Approve</span>
                    </button>
                  )}

                  {comment.status !== 'REJECTED' && (
                    <button
                      onClick={() => moderateMutation.mutate({ id: comment.id, status: 'REJECTED' })}
                      className="px-3 py-1.5 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-semibold hover:bg-slate-300"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Reject</span>
                    </button>
                  )}

                  {comment.status !== 'SPAM' && (
                    <button
                      onClick={() => moderateMutation.mutate({ id: comment.id, status: 'SPAM' })}
                      className="px-3 py-1.5 bg-amber-500 text-white rounded-lg text-xs font-semibold flex items-center space-x-1"
                    >
                      <ShieldAlert className="w-3.5 h-3.5" />
                      <span>Spam</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
