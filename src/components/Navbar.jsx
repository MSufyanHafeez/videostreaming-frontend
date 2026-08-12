import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, PlusSquare, Bell, Flame, User, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import NotificationPopover from './NotificationPopover';

export default function Navbar({ onOpenUpload }) {
  const { user, isAuthenticated } = useAuth();
  const { notifications, activeUsersCount } = useSocket();
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const navigate = useNavigate();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <header className="sticky top-0 z-40 glass-nav px-4 lg:px-8 py-3 transition-all duration-300">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center space-x-2 group shrink-0">
          <div className="w-10 h-10 rounded-xl gradient-brand flex items-center justify-center shadow-lg shadow-brand-pink/20 group-hover:scale-105 transition-transform duration-300">
            <Flame className="w-6 h-6 text-white fill-white/20" />
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-xl tracking-tight gradient-text">
              VibeStream
            </span>
            <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-medium -mt-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>{activeUsersCount} live now</span>
            </div>
          </div>
        </Link>

        {/* Global Search Input */}
        <form onSubmit={handleSearchSubmit} className="flex-1 max-w-md hidden sm:block">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search creators, posts, #tags..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-900/80 border border-slate-800 text-slate-200 placeholder-slate-500 text-sm rounded-full pl-10 pr-4 py-2 focus:outline-none focus:border-brand-pink/60 focus:ring-1 focus:ring-brand-pink/60 transition-all"
            />
          </div>
        </form>

        {/* Action Controls */}
        <div className="flex items-center space-x-3 sm:space-x-4">
          {/* Create Upload Button */}
          <button
            onClick={onOpenUpload}
            className="flex items-center space-x-2 px-3.5 py-2 rounded-full gradient-brand text-white font-semibold text-xs sm:text-sm hover:opacity-90 shadow-md shadow-brand-pink/20 transition-all hover:scale-105 active:scale-95"
          >
            <PlusSquare className="w-4 h-4" />
            <span className="hidden sm:inline">Create</span>
          </button>

          {/* Real-time Notifications Bell */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-2 rounded-xl bg-slate-800/60 hover:bg-slate-800 text-slate-300 hover:text-white transition-all relative border border-slate-700/50"
            >
              <Bell className="w-5 h-5" />
              {notifications.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-brand-magenta text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-bounce">
                  {notifications.length}
                </span>
              )}
            </button>
            <NotificationPopover
              isOpen={showNotifications}
              onClose={() => setShowNotifications(false)}
            />
          </div>

          {/* User Profile Avatar / Login Link */}
          {isAuthenticated && user ? (
            <Link
              to={`/profile/${user.username || user.id}`}
              className="flex items-center space-x-2 p-1 rounded-full bg-slate-800/40 hover:bg-slate-800 border border-slate-700/50 transition-all group"
            >
              <img
                src={user.avatar}
                alt={user.username}
                className="w-8 h-8 rounded-full object-cover ring-2 ring-brand-pink/60 group-hover:ring-brand-pink"
              />
              <span className="text-xs font-semibold text-slate-200 pr-2 hidden md:inline">
                {user.username}
              </span>
            </Link>
          ) : (
            <Link
              to="/login"
              className="flex items-center space-x-1.5 px-4 py-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-xs sm:text-sm border border-slate-700 transition-all"
            >
              <LogIn className="w-4 h-4 text-brand-pink" />
              <span>Login</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
