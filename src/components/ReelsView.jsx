import React, { useState, useRef } from 'react';
import { Heart, MessageCircle, Share2, Volume2, VolumeX, Music2, UserPlus, Check, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function ReelsView({ posts, onOpenComments }) {
  const { user } = useAuth();
  const [activeMuted, setActiveMuted] = useState(true);

  return (
    <div className="w-full max-w-md mx-auto h-[calc(100vh-80px)] overflow-y-snap overflow-y-scroll snap-y snap-mandatory no-scrollbar rounded-3xl border border-slate-800 shadow-2xl bg-black">
      {posts && posts.length > 0 ? (
        posts.map((post) => (
          <ReelItem
            key={post._id || post.id}
            post={post}
            isMuted={activeMuted}
            toggleMute={() => setActiveMuted(!activeMuted)}
            onOpenComments={onOpenComments}
            currentUser={user}
          />
        ))
      ) : (
        <div className="h-full flex items-center justify-center text-slate-400 text-sm">
          No video reels available yet. Try uploading one!
        </div>
      )}
    </div>
  );
}

function ReelItem({ post, isMuted, toggleMute, onOpenComments, currentUser }) {
  const [isLiked, setIsLiked] = useState(post.likes?.includes(currentUser?.id || currentUser?._id));
  const [likesCount, setLikesCount] = useState(post.likes?.length || 0);
  const [isFollowing, setIsFollowing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [userRating, setUserRating] = useState(
    post.ratings?.find((r) => (r.user?._id || r.user) === (currentUser?.id || currentUser?._id))?.score || 0
  );
  const [ratingAverage, setRatingAverage] = useState(post.ratingAverage || 0);
  const videoRef = useRef(null);

  const handleRate = async (score) => {
    setUserRating(score);
    try {
      const res = await API.post(`/posts/${post._id || post.id}/rate`, { score });
      if (res.data) {
        setRatingAverage(res.data.ratingAverage);
      }
    } catch (err) {}
  };

  const handleLike = async () => {
    const nextState = !isLiked;
    setIsLiked(nextState);
    setLikesCount((prev) => (nextState ? prev + 1 : Math.max(0, prev - 1)));
    try {
      await API.post(`/posts/${post._id || post.id}/like`);
    } catch (err) {}
  };

  const handleFollowToggle = async () => {
    setIsFollowing(!isFollowing);
    try {
      if (post.author?._id) {
        await API.post(`/users/${post.author._id}/follow`);
      }
    } catch (err) {}
  };

  const authorName = post.author?.name || post.author?.username || 'Creator';
  const authorUsername = post.author?.username || 'creator';
  const authorAvatar = post.author?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150';

  return (
    <div className="relative w-full h-full snap-start shrink-0 bg-black flex items-center justify-center overflow-hidden">
      {post.mediaType === 'video' ? (
        <video
          ref={videoRef}
          src={post.mediaUrl}
          autoPlay
          loop
          muted={isMuted}
          playsInline
          className="w-full h-full object-cover"
        />
      ) : (
        <img src={post.mediaUrl} alt={post.caption} className="w-full h-full object-cover" />
      )}

      {/* Dark overlay gradients for text readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/80 pointer-events-none" />

      {/* Mute Control Top Right */}
      <button
        onClick={toggleMute}
        className="absolute top-4 right-4 p-2.5 rounded-full bg-black/50 text-white backdrop-blur-md hover:bg-black/70 transition-all z-20"
      >
        {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
      </button>

      {/* Vertical Action Bar Right */}
      <div className="absolute right-3 bottom-16 flex flex-col items-center space-y-5 z-20">
        {/* Creator Avatar with Follow plus badge */}
        <div className="relative">
          <Link to={`/profile/${authorUsername}`}>
            <img
              src={authorAvatar}
              alt={authorUsername}
              className="w-11 h-11 rounded-full object-cover ring-2 ring-brand-magenta shadow-lg"
            />
          </Link>
          <button
            onClick={handleFollowToggle}
            className={`absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-5 h-5 rounded-full flex items-center justify-center text-white text-xs font-bold shadow-md transition-transform ${
              isFollowing ? 'bg-emerald-500' : 'bg-brand-magenta hover:scale-110'
            }`}
          >
            {isFollowing ? <Check className="w-3 h-3" /> : <UserPlus className="w-3 h-3" />}
          </button>
        </div>

        {/* Like */}
        <button onClick={handleLike} className="flex flex-col items-center space-y-1">
          <div className="p-3 rounded-full bg-black/40 backdrop-blur-md hover:bg-black/60 transition-all">
            <Heart className={`w-6 h-6 ${isLiked ? 'text-brand-magenta fill-brand-magenta' : 'text-white'}`} />
          </div>
          <span className="text-xs font-bold text-white shadow-sm">{likesCount}</span>
        </button>

        {/* Comment */}
        <button onClick={() => onOpenComments(post)} className="flex flex-col items-center space-y-1">
          <div className="p-3 rounded-full bg-black/40 backdrop-blur-md hover:bg-black/60 transition-all">
            <MessageCircle className="w-6 h-6 text-white" />
          </div>
          <span className="text-xs font-bold text-white shadow-sm">{post.commentsCount || 0}</span>
        </button>

        {/* Rating */}
        <div className="flex flex-col items-center space-y-1">
          <button
            onClick={() => handleRate(userRating === 5 ? 4 : 5)}
            className="p-3 rounded-full bg-black/40 backdrop-blur-md hover:bg-black/60 transition-all text-amber-400"
            title="Rate video"
          >
            <Star className={`w-6 h-6 ${userRating > 0 ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
          </button>
          <span className="text-[10px] font-bold text-amber-400">{ratingAverage > 0 ? ratingAverage : 'Rate'}</span>
        </div>

        {/* Share */}
        <div className="relative">
          <button
            onClick={() => {
              navigator.clipboard.writeText(window.location.origin + `/posts/${post._id || post.id}`);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            }}
            className="p-3 rounded-full bg-black/40 backdrop-blur-md hover:bg-black/60 text-white transition-all"
            title="Share video link"
          >
            <Share2 className="w-6 h-6" />
          </button>
          {copied && (
            <span className="absolute -top-7 right-0 bg-emerald-500 text-white text-[10px] px-2 py-0.5 rounded-full font-bold whitespace-nowrap shadow-lg">
              Copied!
            </span>
          )}
        </div>
      </div>

      {/* Reel Bottom Meta (Caption, Audio title, Creator username) */}
      <div className="absolute bottom-4 left-4 right-16 z-20 text-white space-y-2">
        <Link to={`/profile/${authorUsername}`} className="font-extrabold text-sm hover:underline block">
          @{authorUsername}
        </Link>
        {post.caption && <p className="text-xs text-slate-200 line-clamp-2 leading-relaxed">{post.caption}</p>}

        <div className="flex items-center space-x-2 text-[11px] text-slate-300">
          <Music2 className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '4s' }} />
          <span className="truncate">Original audio — {authorName}</span>
        </div>
      </div>
    </div>
  );
}
