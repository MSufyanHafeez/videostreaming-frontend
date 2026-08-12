import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Grid, Bookmark, Tag, UserPlus, Check, Settings, Heart, MessageCircle } from 'lucide-react';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage({ onOpenComments }) {
  const { username } = useParams();
  const { user: currentUser } = useAuth();
  const [profileUser, setProfileUser] = useState(null);
  const [userPosts, setUserPosts] = useState([]);
  const [activeTab, setActiveTab] = useState('posts');
  const [isFollowing, setIsFollowing] = useState(false);
  const [followersCount, setFollowersCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, [username]);

  const fetchProfile = async () => {
    try {
      const res = await API.get(`/users/profile/${username || currentUser?.username}`);
      setProfileUser(res.data.user);
      setUserPosts(res.data.posts || []);
      setFollowersCount(res.data.followersCount || res.data.user?.followers?.length || 0);
      setIsFollowing(res.data.user?.followers?.includes(currentUser?.id || currentUser?._id));
    } catch (err) {
      console.error('Failed to load profile:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFollowToggle = async () => {
    if (!profileUser) return;
    const nextState = !isFollowing;
    setIsFollowing(nextState);
    setFollowersCount((prev) => (nextState ? prev + 1 : Math.max(0, prev - 1)));

    try {
      await API.post(`/users/${profileUser._id || profileUser.id}/follow`);
    } catch (err) {
      console.error('Failed to toggle follow:', err.message);
    }
  };

  const isOwnProfile = !username || username === currentUser?.username;
  const { updateRole } = useAuth();
  const [switching, setSwitching] = useState(false);

  const handleRoleSwitch = async () => {
    const nextRole = (profileUser?.role || currentUser?.role) === 'creator' ? 'consumer' : 'creator';
    setSwitching(true);
    try {
      const res = await updateRole(nextRole);
      setProfileUser((prev) => (prev ? { ...prev, role: res.role } : prev));
    } catch (err) {
      alert('Failed to switch account role');
    } finally {
      setSwitching(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-20 text-slate-400 text-sm font-semibold animate-pulse">
        Loading profile...
      </div>
    );
  }

  const avatar = profileUser?.avatar || currentUser?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150';
  const name = profileUser?.name || profileUser?.username || currentUser?.username;
  const bio = profileUser?.bio || 'Digital creator | VibeStream member';
  const currentRole = profileUser?.role || currentUser?.role || 'consumer';

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      {/* Profile Header */}
      <div className="glass-card p-6 sm:p-8 rounded-3xl border border-slate-800 flex flex-col md:flex-row items-center md:items-start space-y-6 md:space-y-0 md:space-x-8 text-center md:text-left">
        {/* Avatar */}
        <div className="relative">
          <img
            src={avatar}
            alt={name}
            className="w-28 h-28 sm:w-32 sm:h-32 rounded-full object-cover ring-4 ring-brand-pink/60 shadow-xl"
          />
        </div>

        {/* Info & Stats */}
        <div className="flex-1 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center space-x-2 justify-center md:justify-start">
                <h1 className="text-2xl font-extrabold text-slate-100">{name}</h1>
                <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border uppercase tracking-wider ${
                  currentRole === 'creator'
                    ? 'bg-brand-purple/20 text-brand-purple border-brand-purple/40 shadow-sm shadow-brand-purple/20'
                    : 'bg-brand-pink/10 text-brand-pink border-brand-pink/30'
                }`}>
                  {currentRole === 'creator' ? '🎬 Creator' : '👁️ Consumer'}
                </span>
              </div>
              <p className="text-sm font-semibold text-brand-pink">@{profileUser?.username || username}</p>
            </div>

            {/* Action Buttons */}
            {isOwnProfile ? (
              <div className="flex items-center space-x-2 self-center sm:self-auto">
                <button
                  onClick={handleRoleSwitch}
                  disabled={switching}
                  className={`px-3.5 py-2 rounded-full text-xs font-bold transition-all border shadow-sm ${
                    currentRole === 'consumer'
                      ? 'bg-gradient-to-r from-brand-purple to-brand-pink text-white border-transparent shadow-brand-purple/20 hover:opacity-90'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                  }`}
                >
                  {switching
                    ? 'Updating...'
                    : currentRole === 'consumer'
                    ? '⚡ Switch to Creator'
                    : 'Switch to Consumer'}
                </button>
              </div>
            ) : (
              <button
                onClick={handleFollowToggle}
                className={`px-6 py-2 rounded-full text-xs font-bold flex items-center justify-center space-x-1.5 transition-all self-center sm:self-auto ${
                  isFollowing
                    ? 'bg-slate-800 text-slate-200 border border-slate-700 hover:bg-slate-700'
                    : 'gradient-brand text-white shadow-lg shadow-brand-pink/20 hover:opacity-90'
                }`}
              >
                {isFollowing ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Following</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4" />
                    <span>Follow</span>
                  </>
                )}
              </button>
            )}
          </div>

          {/* Stats Bar */}
          <div className="flex justify-center md:justify-start items-center space-x-6 sm:space-x-8 py-2 border-y border-slate-800/60">
            <div>
              <span className="font-extrabold text-slate-100 text-base block">{userPosts.length}</span>
              <span className="text-[11px] text-slate-400 font-medium uppercase tracking-wider">Posts</span>
            </div>
            <div>
              <span className="font-extrabold text-slate-100 text-base block">{followersCount}</span>
              <span className="text-[11px] text-slate-400 font-medium uppercase tracking-wider">Followers</span>
            </div>
            <div>
              <span className="font-extrabold text-slate-100 text-base block">
                {profileUser?.followingCount || profileUser?.following?.length || 0}
              </span>
              <span className="text-[11px] text-slate-400 font-medium uppercase tracking-wider">Following</span>
            </div>
          </div>

          {/* Bio */}
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{bio}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex justify-center border-b border-slate-800">
        <button
          onClick={() => setActiveTab('posts')}
          className={`flex items-center space-x-2 px-6 py-3 font-bold text-xs uppercase tracking-wider transition-colors border-b-2 ${
            activeTab === 'posts'
              ? 'border-brand-pink text-brand-pink'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Grid className="w-4 h-4" />
          <span>Posts</span>
        </button>
        <button
          onClick={() => setActiveTab('saved')}
          className={`flex items-center space-x-2 px-6 py-3 font-bold text-xs uppercase tracking-wider transition-colors border-b-2 ${
            activeTab === 'saved'
              ? 'border-brand-pink text-brand-pink'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Bookmark className="w-4 h-4" />
          <span>Saved</span>
        </button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {userPosts.length === 0 ? (
          <div className="col-span-full text-center py-12 text-slate-500 text-xs">
            No posts uploaded yet.
          </div>
        ) : (
          userPosts.map((post) => (
            <div
              key={post._id || post.id}
              onClick={() => onOpenComments(post)}
              className="group relative aspect-square bg-slate-900 rounded-2xl overflow-hidden cursor-pointer border border-slate-800"
            >
              <img src={post.mediaUrl} alt={post.caption} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-4 text-white font-bold text-sm">
                <div className="flex items-center space-x-1">
                  <Heart className="w-4 h-4 fill-white text-white" />
                  <span>{post.likes?.length || 0}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <MessageCircle className="w-4 h-4 fill-white text-white" />
                  <span>{post.commentsCount || 0}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
