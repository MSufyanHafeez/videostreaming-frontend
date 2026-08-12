import React, { useState, useEffect } from 'react';
import { Heart, MessageCircle, Play, Tag, Compass } from 'lucide-react';
import API from '../services/api';

const FEATURED_TAGS = ['all', 'tokyo', 'cyberpunk', 'ocean', 'reels', 'art', 'skate', 'coffee'];

export default function ExplorePage({ onOpenComments }) {
  const [posts, setPosts] = useState([]);
  const [activeTag, setActiveTag] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchExplorePosts();
  }, []);

  const fetchExplorePosts = async () => {
    try {
      const res = await API.get('/posts?limit=20');
      setPosts(res.data.posts || []);
    } catch (err) {
      console.error('Failed to load explore content:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const filteredPosts = activeTag === 'all'
    ? posts
    : posts.filter(p => p.tags && p.tags.includes(activeTag));

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-20">
      {/* Header */}
      <div className="flex items-center space-x-3">
        <div className="p-2 rounded-2xl bg-brand-pink/20 text-brand-pink border border-brand-pink/30">
          <Compass className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-slate-100">Explore Content</h1>
          <p className="text-xs text-slate-400">Discover trending photos, cinematic reels, and visual creators</p>
        </div>
      </div>

      {/* Tags Chips Bar */}
      <div className="flex items-center space-x-2 overflow-x-auto no-scrollbar pb-2">
        {FEATURED_TAGS.map((tag) => (
          <button
            key={tag}
            onClick={() => setActiveTag(tag)}
            className={`px-4 py-2 rounded-full text-xs font-bold capitalize transition-all whitespace-nowrap ${
              activeTag === tag
                ? 'gradient-brand text-white shadow-md shadow-brand-pink/20 scale-105'
                : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            #{tag}
          </button>
        ))}
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
        {filteredPosts.map((post) => (
          <div
            key={post._id || post.id}
            onClick={() => onOpenComments(post)}
            className="group relative aspect-square bg-slate-900 rounded-2xl overflow-hidden cursor-pointer border border-slate-800"
          >
            {post.mediaType === 'video' ? (
              <div className="w-full h-full relative">
                <video src={post.mediaUrl} className="w-full h-full object-cover" />
                <div className="absolute top-2.5 right-2.5 p-1.5 rounded-full bg-black/60 text-white backdrop-blur-md">
                  <Play className="w-3.5 h-3.5 fill-white" />
                </div>
              </div>
            ) : (
              <img
                src={post.mediaUrl}
                alt={post.caption}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              />
            )}

            {/* Hover Overlay */}
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-6 text-white font-bold text-sm backdrop-blur-[2px]">
              <div className="flex items-center space-x-1.5">
                <Heart className="w-5 h-5 fill-white text-white" />
                <span>{post.likes?.length || 0}</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <MessageCircle className="w-5 h-5 fill-white text-white" />
                <span>{post.commentsCount || 0}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
