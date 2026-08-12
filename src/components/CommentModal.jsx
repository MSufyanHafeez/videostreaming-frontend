import React, { useState, useEffect } from 'react';
import { X, Send, MessageCircle } from 'lucide-react';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getSocket } from '../services/socket';

export default function CommentModal({ post, isOpen, onClose }) {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (post && isOpen) {
      fetchComments();
    }
  }, [post, isOpen]);

  const fetchComments = async () => {
    try {
      const res = await API.get(`/posts/${post._id || post.id}/comments`);
      setComments(res.data);
    } catch (err) {
      console.error('Failed to load comments:', err.message);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    setLoading(true);
    try {
      const res = await API.post(`/posts/${post._id || post.id}/comments`, { text: text.trim() });
      setComments((prev) => [res.data, ...prev]);
      setText('');

      // Realtime socket notification
      const socket = getSocket();
      socket.emit('new_comment', {
        postId: post._id || post.id,
        authorId: post.author?._id || post.author,
        senderId: user?.id || user?._id,
        senderUsername: user?.username,
        text: text.trim(),
      });
    } catch (err) {
      alert('Failed to post comment');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !post) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="glass-card w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl border border-slate-700/60 flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <MessageCircle className="w-5 h-5 text-cyan-400" />
            <h3 className="font-bold text-slate-100">Comments ({comments.length})</h3>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Comment List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3.5 pr-2">
          {comments.length === 0 ? (
            <div className="text-center py-10 text-slate-500 text-sm">
              No comments yet. Be the first to start the conversation!
            </div>
          ) : (
            comments.map((comment, index) => (
              <div key={comment._id || index} className="flex items-start space-x-3 group">
                <img
                  src={comment.user?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'}
                  alt={comment.user?.username || 'user'}
                  className="w-8 h-8 rounded-full object-cover ring-1 ring-slate-700 shrink-0"
                />
                <div className="flex-1 bg-slate-900/60 rounded-2xl p-3 border border-slate-800">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-slate-200">
                      @{comment.user?.username || 'user'}
                    </span>
                    <span className="text-[10px] text-slate-400">Just now</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{comment.text}</p>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Add Comment Bar */}
        <form onSubmit={handleAddComment} className="p-4 border-t border-slate-800 flex items-center space-x-2 bg-slate-950/60">
          <input
            type="text"
            placeholder="Add a comment..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="flex-1 bg-slate-900 border border-slate-800 rounded-full px-4 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-pink transition-all"
          />
          <button
            type="submit"
            disabled={!text.trim() || loading}
            className="p-2.5 rounded-full gradient-brand text-white hover:opacity-90 disabled:opacity-40 transition-opacity"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
