import React from 'react';
import { Search, MessageSquarePlus, Pin } from 'lucide-react';
import { useChatStore } from '../store/chatStore';
import { useAuthStore } from '../store/authStore';
import { Avatar } from './Avatar';
import { formatDistanceToNow } from 'date-fns';

interface ConversationListProps {
  onSelectContact: (contactId: string) => void;
}

export const ConversationList: React.FC<ConversationListProps> = ({ onSelectContact }) => {
  const {
    activeContactId,
    searchQuery,
    setSearchQuery,
    getConversations,
    typingUsers,
  } = useChatStore();
  const { currentUser } = useAuthStore();

  const conversations = getConversations();
  const filtered = conversations.filter(c =>
    c.contact.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.contact.uniqueCode.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatTime = (dateStr?: string) => {
    if (!dateStr) return '';
    try {
      return formatDistanceToNow(new Date(dateStr), { addSuffix: false })
        .replace('about ', '')
        .replace(' minutes', 'm')
        .replace(' minute', 'm')
        .replace(' hours', 'h')
        .replace(' hour', 'h')
        .replace(' days', 'd')
        .replace(' day', 'd')
        .replace(' seconds', 's')
        .replace(' second', 's');
    } catch {
      return '';
    }
  };

  return (
    <div className="w-72 flex flex-col bg-[#111118] border-r border-white/5 flex-shrink-0">
      {/* Header */}
      <div className="px-4 pt-5 pb-3">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-white">Messages</h2>
          <button
            title="New Chat"
            className="w-8 h-8 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl flex items-center justify-center transition-colors cursor-pointer shadow-md shadow-indigo-900/40"
          >
            <MessageSquarePlus className="w-4 h-4" fill="currentColor" />
          </button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            placeholder="Search conversations..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full bg-[#1a1a24] border border-white/5 rounded-xl pl-9 pr-4 py-2 text-sm text-gray-300 placeholder-gray-600 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/20 transition-all duration-200"
          />
        </div>
      </div>

      {/* Pinned indicator */}
      {filtered.length > 0 && (
        <div className="px-4 mb-1">
          <div className="flex items-center gap-1.5 text-[10px] font-semibold text-gray-600 uppercase tracking-wider">
            <Pin className="w-2.5 h-2.5" fill="currentColor" />
            All Messages
          </div>
        </div>
      )}

      {/* List */}
      <div className="flex-1 overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 text-gray-600">
            <MessageSquarePlus className="w-8 h-8 mb-2 opacity-40" />
            <p className="text-sm">No conversations found</p>
          </div>
        ) : (
          <div className="px-2">
            {filtered.map(({ contact, lastMessage, unreadCount, isTyping }) => {
              const isActive = activeContactId === contact.id;
              const isTypingNow = isTyping || typingUsers[contact.id];

              return (
                <button
                  key={contact.id}
                  onClick={() => onSelectContact(contact.id)}
                  className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl mb-1 transition-all duration-200 text-left cursor-pointer group ${
                    isActive
                      ? 'bg-indigo-600/15 border border-indigo-500/20'
                      : 'hover:bg-white/4 border border-transparent'
                  }`}
                >
                  <Avatar
                    username={contact.username}
                    userId={contact.id}
                    size="sm"
                    showStatus
                    status={contact.status}
                  />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <span className={`text-sm font-semibold truncate ${isActive ? 'text-indigo-300' : 'text-gray-200'}`}>
                        {contact.username}
                      </span>
                      <span className="text-[10px] text-gray-600 flex-shrink-0 ml-1">
                        {formatTime(lastMessage?.createdAt)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <p className="text-xs text-gray-500 truncate flex-1">
                        {isTypingNow ? (
                          <span className="text-indigo-400 font-medium">typing...</span>
                        ) : lastMessage ? (
                          <>
                            {lastMessage.senderId === currentUser?.id && (
                              <span className="text-gray-600">You: </span>
                            )}
                            {lastMessage.content}
                          </>
                        ) : (
                          <span className="text-gray-600">No messages yet</span>
                        )}
                      </p>
                      {unreadCount > 0 && (
                        <span className="ml-1 min-w-5 h-5 bg-indigo-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1 flex-shrink-0">
                          {unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
