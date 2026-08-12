import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageCircle, Share2, Bookmark, Volume2, VolumeX, Play, Pause, MoreHorizontal, Trash2, Star, BadgeCheck } from 'lucide-react';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getSocket } from '../services/socket';

export default function PostCard({ post, onOpenComments, onDeletePost }) {
  const { user } = useAuth();
  const [likes, setLikes] = useState(post.likes || []);
  const [isLiked, setIsLiked] = useState(post.likes?.includes(user?.id || user?._id));
  const [likesCount, setLikesCount] = useState(post.likes?.length || 0);
  const [ratingAverage, setRatingAverage] = useState(post.ratingAverage || 0);
  const [ratingCount, setRatingCount] = useState(post.ratingCount || 0);
  const [userRating, setUserRating] = useState(
    post.ratings?.find((r) => (r.user?._id || r.user) === (user?.id || user?._id))?.score || 0
  );
  const [hoverRating, setHoverRating] = useState(0);
  const [showHeartAnim, setShowHeartAnim] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [copied, setCopied] = useState(false);
  const videoRef = useRef(null);

  const handleRate = async (score) => {
    setUserRating(score);
    try {
      const res = await API.post(`/posts/${post._id || post.id}/rate`, { score });
      if (res.data) {
        setRatingAverage(res.data.ratingAverage);
        setRatingCount(res.data.ratingCount);
      }
    } catch (err) {
      console.error('Failed to submit rating:', err.message);
    }
  };

  const handleLike = async () => {
    const nextState = !isLiked;
    setIsLiked(nextState);
    setLikesCount((prev) => (nextState ? prev + 1 : Math.max(0, prev - 1)));

    try {
      await API.post(`/posts/${post._id || post.id}/like`);
      // Emit socket notification
      if (nextState) {
        const socket = getSocket();
        socket.emit('like_post', {
          postId: post._id || post.id,
          authorId: post.author?._id || post.author,
          senderId: user?.id || user?._id,
          senderUsername: user?.username,
        });
      }
    } catch (err) {
      console.error('Failed to toggle like:', err.message);
    }
  };

  const handleDoubleTap = () => {
    if (!isLiked) {
      handleLike();
    }
    setShowHeartAnim(true);
    setTimeout(() => setShowHeartAnim(false), 800);
  };

  const togglePlayVideo = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const toggleMuteVideo = (e) => {
    e.stopPropagation();
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleShare = () => {
    const url = window.location.origin + `/posts/${post._id || post.id}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const authorName = post.author?.name || post.author?.username || 'Creator';
  const authorUsername = post.author?.username || 'user';
  const authorAvatar = post.author?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150';

  return (
    <article className="glass-card rounded-3xl overflow-hidden border border-slate-800 shadow-xl mb-6 transition-all hover:border-slate-700/80">
      {/* Post Header */}
      <div className="p-4 flex items-center justify-between">
        <Link to={`/profile/${authorUsername}`} className="flex items-center space-x-3 group">
          <img
            src={authorAvatar}
            alt={authorUsername}
            className="w-10 h-10 rounded-full object-cover ring-2 ring-brand-pink/50 group-hover:ring-brand-pink transition-all"
          />
          <div>
            <div className="flex items-center space-x-1.5">
              <h4 className="text-sm font-bold text-slate-100 group-hover:text-brand-pink transition-colors leading-tight">
                {authorName}
              </h4>
              {post.author?.role === 'creator' && (
                <span className="inline-flex items-center text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-brand-purple/20 text-brand-purple border border-brand-purple/30">
                  <BadgeCheck className="w-3 h-3 mr-0.5 fill-brand-purple/30" /> Creator
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-400">@{authorUsername}</p>
          </div>
        </Link>

        {/* Delete Post if Owner/Admin */}
        {(user?.id === post.author?._id || user?.role === 'admin') && onDeletePost && (
          <button
            onClick={() => onDeletePost(post._id || post.id)}
            className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
            title="Delete post"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Media Display Container */}
      <div
        className="relative bg-black aspect-square max-h-[520px] flex items-center justify-center overflow-hidden cursor-pointer select-none group"
        onDoubleClick={handleDoubleTap}
      >
        {post.mediaType === 'video' ? (
          <div className="relative w-full h-full" onClick={togglePlayVideo}>
            <video
              ref={videoRef}
              src={post.mediaUrl}
              autoPlay
              loop
              muted={isMuted}
              playsInline
              className="w-full h-full object-cover"
            />
            {/* Video Controls Overlay */}
            <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <div className="p-4 rounded-full bg-black/60 text-white backdrop-blur-md">
                {isPlaying ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8 fill-white ml-1" />}
              </div>
            </div>
            {/* Mute Button */}
            <button
              onClick={toggleMuteVideo}
              className="absolute bottom-3 right-3 p-2.5 rounded-full bg-black/60 text-white backdrop-blur-md hover:bg-black/80 transition-all z-10"
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
        ) : (
          <img
            src={post.mediaUrl}
            alt={post.caption || 'VibeStream photo'}
            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
          />
        )}

        {/* Floating Double-Tap Heart Overlay */}
        {showHeartAnim && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
            <Heart className="w-24 h-24 text-brand-pink fill-brand-pink animate-heart-bounce drop-shadow-[0_10px_20px_rgba(254,44,85,0.6)]" />
          </div>
        )}
      </div>

      {/* Action Controls Bar */}
      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            {/* Like */}
            <button
              onClick={handleLike}
              className="flex items-center space-x-1.5 group focus:outline-none"
            >
              <Heart
                className={`w-6 h-6 transition-transform group-hover:scale-110 ${
                  isLiked ? 'text-brand-pink fill-brand-pink' : 'text-slate-300 hover:text-slate-100'
                }`}
              />
              <span className="text-xs font-bold text-slate-300">{likesCount}</span>
            </button>

            {/* Comment */}
            <button
              onClick={() => onOpenComments(post)}
              className="flex items-center space-x-1.5 text-slate-300 hover:text-cyan-400 transition-colors group"
            >
              <MessageCircle className="w-6 h-6 group-hover:scale-110 transition-transform" />
              <span className="text-xs font-bold">{post.commentsCount || 0}</span>
            </button>

            {/* Share */}
            <button
              onClick={handleShare}
              className="text-slate-300 hover:text-emerald-400 transition-colors relative"
              title="Share post"
            >
              <Share2 className="w-5 h-5" />
              {copied && (
                <span className="absolute -top-7 left-1/2 -translate-x-1/2 bg-emerald-500 text-white text-[10px] px-2 py-0.5 rounded-full font-bold whitespace-nowrap shadow-lg">
                  Copied link!
                </span>
              )}
            </button>
          </div>

          {/* Bookmark */}
          <button className="text-slate-400 hover:text-amber-400 transition-colors">
            <Bookmark className="w-5 h-5" />
          </button>
        </div>

        {/* Star Rating Section (1 to 5 stars) */}
        <div className="flex items-center justify-between py-1.5 px-3 rounded-2xl bg-slate-900/60 border border-slate-800/80">
          <div className="flex items-center space-x-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                onClick={() => handleRate(star)}
                className="p-1 focus:outline-none transition-transform hover:scale-125"
                title={`Rate ${star} star${star > 1 ? 's' : ''}`}
              >
                <Star
                  className={`w-4 h-4 transition-colors ${
                    (hoverRating || userRating) >= star
                      ? 'text-amber-400 fill-amber-400'
                      : 'text-slate-600'
                  }`}
                />
              </button>
            ))}
          </div>
          <div className="text-[11px] font-semibold text-slate-400 flex items-center gap-1.5">
            <span className="text-amber-400 font-bold">{ratingAverage > 0 ? ratingAverage : 'New'}</span>
            <span>({ratingCount} {ratingCount === 1 ? 'rating' : 'ratings'})</span>
          </div>
        </div>

        {/* Caption & Hashtags */}
        {post.caption && (
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
            <span className="font-bold text-white mr-2">@{authorUsername}</span>
            {post.caption}
          </p>
        )}

        {/* Tags Chips */}
        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {post.tags.map((tag, idx) => (
              <Link
                key={idx}
                to={`/search?q=${encodeURIComponent(tag)}`}
                className="text-[11px] font-semibold text-brand-pink hover:underline"
              >
                #{tag}
              </Link>
            ))}
          </div>
        )}

        {/* View comments trigger link */}
        <button
          onClick={() => onOpenComments(post)}
          className="text-xs text-slate-500 hover:text-slate-300 transition-colors font-medium"
        >
          View all {post.commentsCount || 0} comments
        </button>
      </div>
    </article>
  );
}
