import React from 'react';
import {
  MessageSquare, Users, UserCircle, LogOut,
  Settings,
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useChatStore } from '../store/chatStore';
import { Avatar } from './Avatar';
import type { View } from '../types';

interface SidebarProps {
  activeView: View;
  onViewChange: (view: View) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeView, onViewChange }) => {
  const { currentUser, logout } = useAuthStore();
  const { friendRequests, getConversations } = useChatStore();

  const pendingRequests = friendRequests.filter(
    request => request.status === 'pending' && request.to.id === currentUser?.id
  );
  const totalUnread = getConversations().reduce((sum, c) => sum + c.unreadCount, 0);

  const navItems = [
    {
      id: 'chat' as View,
      icon: MessageSquare,
      label: 'Chats',
      badge: totalUnread,
    },
    {
      id: 'contacts' as View,
      icon: Users,
      label: 'Contacts',
      badge: pendingRequests.length,
    },
    {
      id: 'profile' as View,
      icon: UserCircle,
      label: 'Profile',
      badge: 0,
    },
  ];

  return (
    <aside className="w-16 bg-[#0d0d14] border-r border-white/5 flex flex-col items-center py-4 gap-2 flex-shrink-0">
      {/* Logo */}
      <div className="mb-4">
        <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-900/50">
          <MessageSquare className="w-4 h-4 text-white" fill="white" />
        </div>
      </div>

      {/* Nav items */}
      <nav className="flex flex-col gap-1 flex-1 w-full px-2">
        {navItems.map(({ id, icon: Icon, label, badge }) => (
          <button
            key={id}
            onClick={() => onViewChange(id)}
            title={label}
            className={`relative w-full flex flex-col items-center justify-center py-2.5 rounded-xl transition-all duration-200 cursor-pointer group ${
              activeView === id
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-900/50'
                : 'text-gray-500 hover:text-gray-200 hover:bg-white/5'
            }`}
          >
            <Icon
              className="w-5 h-5"
              fill={activeView === id ? 'white' : 'none'}
              strokeWidth={activeView === id ? 0 : 2}
              style={{ fill: activeView === id ? 'currentColor' : 'none' }}
            />
            {badge > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1">
                {badge > 9 ? '9+' : badge}
              </span>
            )}
            {/* Tooltip */}
            <span className="absolute left-full ml-2 px-2 py-1 bg-[#252535] text-gray-200 text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50">
              {label}
            </span>
          </button>
        ))}
      </nav>

      {/* Bottom actions */}
      <div className="flex flex-col gap-1 w-full px-2">
        <button
          title="Settings"
          onClick={() => onViewChange('profile')}
          className="w-full flex items-center justify-center py-2.5 rounded-xl text-gray-500 hover:text-gray-200 hover:bg-white/5 transition-all duration-200 cursor-pointer"
        >
          <Settings className="w-5 h-5" />
        </button>

        {/* Avatar + logout */}
        <div className="mt-2 flex flex-col items-center gap-2">
          {currentUser && (
            <button
              title="Open Profile"
              onClick={() => onViewChange('profile')}
              className="rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-[#0d0d14]"
            >
              <Avatar
                username={currentUser.username}
                userId={currentUser.id}
                size="sm"
                showStatus
                status={currentUser.status}
                className="cursor-pointer"
              />
            </button>
          )}
          <button
            onClick={() => void logout()}
            title="Sign Out"
            className="w-full flex items-center justify-center py-2 rounded-xl text-gray-600 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};
