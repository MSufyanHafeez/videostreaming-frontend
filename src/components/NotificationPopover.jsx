import React from 'react';
import { Bell, Heart, MessageCircle, UserPlus, Check } from 'lucide-react';
import { useSocket } from '../context/SocketContext';

export default function NotificationPopover({ isOpen, onClose }) {
  const { notifications, clearNotifications } = useSocket();

  if (!isOpen) return null;

  return (
    <div className="absolute right-0 top-12 w-80 sm:w-96 glass-card rounded-2xl shadow-2xl p-4 z-50 animate-fade-in border border-slate-700/60">
      <div className="flex items-center justify-between pb-3 border-b border-slate-700/50">
        <div className="flex items-center space-x-2">
          <Bell className="w-5 h-5 text-brand-pink" />
          <h3 className="font-bold text-slate-100">Notifications</h3>
          {notifications.length > 0 && (
            <span className="bg-brand-pink/20 text-brand-pink text-xs font-semibold px-2 py-0.5 rounded-full">
              {notifications.length} new
            </span>
          )}
        </div>
        {notifications.length > 0 && (
          <button
            onClick={clearNotifications}
            className="text-xs text-slate-400 hover:text-slate-200 transition-colors flex items-center gap-1"
          >
            <Check className="w-3.5 h-3.5" /> Clear all
          </button>
        )}
      </div>

      <div className="mt-3 max-h-80 overflow-y-auto space-y-2 pr-1">
        {notifications.length === 0 ? (
          <div className="text-center py-8 text-slate-400 text-sm">
            <Bell className="w-8 h-8 mx-auto mb-2 text-slate-600 opacity-60" />
            No new notifications right now.
          </div>
        ) : (
          notifications.map((notif, index) => (
            <div
              key={index}
              className="flex items-start space-x-3 p-2.5 rounded-xl bg-slate-800/40 hover:bg-slate-800/80 transition-colors border border-slate-800"
            >
              <div className="p-2 rounded-full bg-slate-700/50 text-brand-pink shrink-0">
                {notif.type === 'like' && <Heart className="w-4 h-4 text-brand-pink fill-brand-pink/30" />}
                {notif.type === 'comment' && <MessageCircle className="w-4 h-4 text-cyan-400" />}
                {notif.type === 'follow' && <UserPlus className="w-4 h-4 text-emerald-400" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-slate-200 leading-snug">{notif.message}</p>
                <span className="text-[10px] text-slate-400 block mt-1">Just now</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
