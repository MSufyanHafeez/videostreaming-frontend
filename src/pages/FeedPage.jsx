import React, { useState, useEffect } from 'react';
import InfiniteScroll from 'react-infinite-scroll-component';
import { Grid, Film, Sparkles } from 'lucide-react';
import API from '../services/api';
import PostCard from '../components/PostCard';
import ReelsView from '../components/ReelsView';

const DEMO_STORIES = [
  { id: 1, name: 'Maya', username: 'neon_vibes', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150', hasStory: true },
  { id: 2, name: 'Julian', username: 'cinematic_motion', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150', hasStory: true },
  { id: 3, name: 'Sophia', username: 'art_and_soul', avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150', hasStory: true },
  { id: 4, name: 'Leo', username: 'urban_skater', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150', hasStory: true },
  { id: 5, name: 'Elena', username: 'travel_bug', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150', hasStory: true },
];

export default function FeedPage({ onOpenComments, createdPost }) {
  const [posts, setPosts] = useState([]);
  const [viewMode, setViewMode] = useState('feed'); // 'feed' or 'reels'
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPosts(1);
  }, []);

  useEffect(() => {
    if (createdPost) {
      setPosts((prev) => [createdPost, ...prev]);
    }
  }, [createdPost]);

  const fetchPosts = async (pageNum) => {
    try {
      const res = await API.get(`/posts?page=${pageNum}&limit=5`);
      const newPosts = res.data.posts || [];
      if (pageNum === 1) {
        setPosts(newPosts);
      } else {
        setPosts((prev) => [...prev, ...newPosts]);
      }
      setHasMore(res.data.hasMore);
    } catch (err) {
      console.error('Failed to fetch posts:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadMorePosts = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchPosts(nextPage);
  };

  const handleDeletePost = async (postId) => {
    try {
      await API.delete(`/posts/${postId}`);
      setPosts((prev) => prev.filter((p) => (p._id || p.id) !== postId));
    } catch (err) {
      alert('Failed to delete post');
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-20">
      {/* Story Bar */}
      <div className="glass-card p-4 rounded-3xl border border-slate-800 flex items-center space-x-4 overflow-x-auto no-scrollbar">
        {DEMO_STORIES.map((story) => (
          <div key={story.id} className="flex flex-col items-center space-y-1.5 shrink-0 cursor-pointer group">
            <div className="p-0.5 rounded-full gradient-brand group-hover:scale-105 transition-transform">
              <img
                src={story.avatar}
                alt={story.username}
                className="w-14 h-14 rounded-full object-cover border-2 border-slate-950"
              />
            </div>
            <span className="text-[11px] font-medium text-slate-300 truncate max-w-[60px]">
              {story.name}
            </span>
          </div>
        ))}
      </div>

      {/* Feed / Reels Mode Toggle Header */}
      <div className="flex items-center justify-between px-2">
        <div className="flex items-center space-x-2">
          <Sparkles className="w-5 h-5 text-brand-pink" />
          <h2 className="text-lg font-extrabold text-slate-100">Latest Feed</h2>
        </div>

        <div className="flex items-center p-1 rounded-full bg-slate-900 border border-slate-800">
          <button
            onClick={() => setViewMode('feed')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
              viewMode === 'feed'
                ? 'gradient-brand text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Grid className="w-3.5 h-3.5" />
            <span>Feed View</span>
          </button>
          <button
            onClick={() => setViewMode('reels')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
              viewMode === 'reels'
                ? 'gradient-brand text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Film className="w-3.5 h-3.5" />
            <span>Reels View</span>
          </button>
        </div>
      </div>

      {/* Content Rendering */}
      {viewMode === 'reels' ? (
        <ReelsView posts={posts.filter((p) => p.mediaType === 'video')} onOpenComments={onOpenComments} />
      ) : (
        <InfiniteScroll
          dataLength={posts.length}
          next={loadMorePosts}
          hasMore={hasMore}
          loader={
            <div className="text-center py-6 text-slate-400 text-xs font-semibold animate-pulse">
              Loading more vibes...
            </div>
          }
          endMessage={
            <div className="text-center py-6 text-slate-500 text-xs font-medium">
              ✨ You've reached the end of your feed!
            </div>
          }
        >
          {posts.map((post) => (
            <PostCard
              key={post._id || post.id}
              post={post}
              onOpenComments={onOpenComments}
              onDeletePost={handleDeletePost}
            />
          ))}
        </InfiniteScroll>
      )}
    </div>
  );
}
