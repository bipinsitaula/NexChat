import React from 'react';
import { MessageSquare, Users, UserCircle } from 'lucide-react';
import { useChatStore } from '../store/chatStore';
import type { View } from '../types';

interface MobileNavProps {
  activeView: View;
  onViewChange: (view: View) => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({ activeView, onViewChange }) => {
  const { friendRequests, getConversations } = useChatStore();
  const pendingRequests = friendRequests.filter(r => r.status === 'pending').length;
  const totalUnread = getConversations().reduce((sum, c) => sum + c.unreadCount, 0);

  const navItems = [
    { id: 'chat' as View, icon: MessageSquare, label: 'Chats', badge: totalUnread },
    { id: 'contacts' as View, icon: Users, label: 'Contacts', badge: pendingRequests },
    { id: 'profile' as View, icon: UserCircle, label: 'Profile', badge: 0 },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-[#111118] border-t border-white/5 flex z-40">
      {navItems.map(({ id, icon: Icon, label, badge }) => (
        <button
          key={id}
          onClick={() => onViewChange(id)}
          className={`flex-1 flex flex-col items-center justify-center py-3 gap-0.5 transition-all duration-200 cursor-pointer ${
            activeView === id ? 'text-indigo-400' : 'text-gray-600 hover:text-gray-400'
          }`}
        >
          <div className="relative">
            <Icon
              className="w-5 h-5"
              fill={activeView === id ? 'currentColor' : 'none'}
              strokeWidth={activeView === id ? 0 : 2}
              style={{ fill: activeView === id ? 'currentColor' : 'none' }}
            />
            {badge > 0 && (
              <span className="absolute -top-1 -right-1.5 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                {badge}
              </span>
            )}
          </div>
          <span className="text-[10px] font-medium">{label}</span>
          {activeView === id && (
            <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-indigo-500 rounded-full" />
          )}
        </button>
      ))}
    </nav>
  );
};
