import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Film, Compass, Search, User, LogOut, PlusSquare } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Sidebar({ onOpenUpload }) {
  const { user, isAuthenticated, logout } = useAuth();

  const navItems = [
    { label: 'Home Feed', path: '/', icon: Home },
    { label: 'Reels Mode', path: '/reels', icon: Film },
    { label: 'Explore', path: '/explore', icon: Compass },
    { label: 'Search', path: '/search', icon: Search },
    { label: 'My Profile', path: `/profile/${user?.username || 'vibestreamer'}`, icon: User },
  ];

  return (
    <>
      {/* Desktop Left Sidebar */}
      <aside className="hidden md:flex flex-col w-60 h-[calc(100vh-65px)] sticky top-[65px] border-r border-slate-800/80 p-4 space-y-6 shrink-0 bg-slate-950/40">
        <div className="space-y-1.5 flex-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center space-x-3.5 px-4 py-3 rounded-2xl text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-brand-pink/20 to-brand-purple/20 text-white font-semibold border border-brand-pink/30 shadow-md'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                  }`
                }
              >
                <Icon className="w-5 h-5 text-brand-pink" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </div>

        {/* Quick Upload Action */}
        <button
          onClick={onOpenUpload}
          className="w-full flex items-center justify-center space-x-2 py-3 px-4 rounded-2xl gradient-brand text-white font-bold text-sm shadow-lg shadow-brand-pink/20 hover:scale-[1.02] active:scale-[0.98] transition-transform"
        >
          <PlusSquare className="w-5 h-5" />
          <span>New Post</span>
        </button>

        {/* User Card & Logout */}
        {isAuthenticated && user && (
          <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between">
            <div className="flex items-center space-x-3 overflow-hidden">
              <img
                src={user.avatar}
                alt={user.username}
                className="w-9 h-9 rounded-full object-cover ring-2 ring-slate-700"
              />
              <div className="truncate">
                <p className="text-xs font-bold text-slate-200 truncate">{user.name || user.username}</p>
                <p className="text-[10px] text-slate-400 truncate">@{user.username}</p>
              </div>
            </div>
            <button
              onClick={logout}
              title="Logout"
              className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </aside>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-slate-950/95 backdrop-blur-lg border-t border-slate-800 px-3 py-2 flex items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `p-2.5 rounded-xl flex flex-col items-center justify-center transition-all ${
                  isActive ? 'text-brand-pink bg-brand-pink/10' : 'text-slate-400 hover:text-slate-200'
                }`
              }
            >
              <Icon className="w-5 h-5" />
            </NavLink>
          );
        })}
      </nav>
    </>
  );
}
