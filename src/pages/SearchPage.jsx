import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, UserPlus, Check, User } from 'lucide-react';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function SearchPage() {
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQuery);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const { user: currentUser } = useAuth();

  useEffect(() => {
    if (query.trim()) {
      handleSearch();
    }
  }, [query]);

  const handleSearch = async () => {
    setLoading(true);
    try {
      const res = await API.get(`/users/search?q=${encodeURIComponent(query.trim())}`);
      setUsers(res.data || []);
    } catch (err) {
      console.error('Search failed:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFollowToggle = async (userId) => {
    try {
      await API.post(`/users/${userId}/follow`);
      setUsers((prev) =>
        prev.map((u) => {
          if (u._id === userId || u.id === userId) {
            const isFollowing = u.followers?.includes(currentUser?.id);
            const newFollowers = isFollowing
              ? u.followers.filter((id) => id !== currentUser?.id)
              : [...(u.followers || []), currentUser?.id];
            return { ...u, followers: newFollowers };
          }
          return u;
        })
      );
    } catch (err) {
      console.error('Failed to toggle follow status:', err.message);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-20">
      {/* Search Input Card */}
      <div className="glass-card p-4 rounded-3xl border border-slate-800">
        <div className="relative">
          <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by username, name, or keywords..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 text-slate-100 placeholder-slate-500 rounded-full pl-12 pr-4 py-3 text-sm focus:outline-none focus:border-brand-pink transition-all"
          />
        </div>
      </div>

      {/* Results Header */}
      <div className="px-2">
        <h2 className="text-lg font-bold text-slate-100">
          {query ? `Search results for "${query}"` : 'Discover Creators'}
        </h2>
      </div>

      {/* User Results List */}
      <div className="space-y-3">
        {users.length === 0 ? (
          <div className="glass-card p-8 rounded-3xl text-center text-slate-400 text-sm">
            <User className="w-10 h-10 mx-auto mb-2 text-slate-600 opacity-60" />
            No creators found matching your query.
          </div>
        ) : (
          users.map((item) => {
            const isFollowing = item.followers?.includes(currentUser?.id || currentUser?._id);
            return (
              <div
                key={item._id || item.id}
                className="glass-card p-4 rounded-2xl border border-slate-800 flex items-center justify-between hover:border-slate-700 transition-all"
              >
                <Link to={`/profile/${item.username}`} className="flex items-center space-x-3 group">
                  <img
                    src={item.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'}
                    alt={item.username}
                    className="w-12 h-12 rounded-full object-cover ring-2 ring-brand-pink/50 group-hover:ring-brand-pink transition-all"
                  />
                  <div>
                    <h4 className="text-sm font-bold text-slate-100 group-hover:text-brand-pink transition-colors">
                      {item.name || item.username}
                    </h4>
                    <p className="text-xs text-slate-400">@{item.username}</p>
                    {item.bio && <p className="text-[11px] text-slate-300 mt-1 line-clamp-1">{item.bio}</p>}
                  </div>
                </Link>

                <button
                  onClick={() => handleFollowToggle(item._id || item.id)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold flex items-center space-x-1.5 transition-all ${
                    isFollowing
                      ? 'bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700'
                      : 'gradient-brand text-white shadow-md shadow-brand-pink/20 hover:opacity-90'
                  }`}
                >
                  {isFollowing ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Following</span>
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>Follow</span>
                    </>
                  )}
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
