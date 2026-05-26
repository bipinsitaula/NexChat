import React, { useEffect, useState } from 'react';
import { MessageSquare } from 'lucide-react';
import { ConversationList } from '../components/ConversationList';
import { ChatWindow } from '../components/ChatWindow';
import { useChatStore } from '../store/chatStore';
import { useAuthStore } from '../store/authStore';


interface ChatPageProps {
  initialContactId?: string | null;
}

export const ChatPage: React.FC<ChatPageProps> = ({ initialContactId }) => {
  const { activeContactId, setActiveContact } = useChatStore();
  const { currentUser } = useAuthStore();
  const [mobileShowChat, setMobileShowChat] = useState(false);

  useEffect(() => {
    if (initialContactId) {
      setActiveContact(initialContactId);
      setMobileShowChat(true);
    }
  }, [initialContactId, setActiveContact]);

  const handleSelectContact = (id: string) => {
    setActiveContact(id);
    setMobileShowChat(true);
  };

  const handleBack = () => {
    setMobileShowChat(false);
  };

  return (
    <div className="flex-1 flex overflow-hidden">
      {/* Conversation list - hidden on mobile when chat is open */}
      <div className={`${mobileShowChat ? 'hidden md:flex' : 'flex'} flex-col`}>
        <ConversationList onSelectContact={handleSelectContact} />
      </div>

      {/* Chat area */}
      <div className={`${mobileShowChat ? 'flex' : 'hidden md:flex'} flex-1 min-w-0`}>
        {activeContactId ? (
          <div className="relative flex-1 flex">
            <ChatWindow
              contactId={activeContactId}
              onBack={handleBack}
            />
          </div>
        ) : (
          <EmptyState currentUser={currentUser} />
        )}
      </div>
    </div>
  );
};

interface EmptyStateProps {
  currentUser: { username: string } | null;
}
const EmptyState: React.FC<EmptyStateProps> = ({ currentUser }) => (
  <div className="flex-1 flex flex-col items-center justify-center bg-[#0d0d14] text-center p-8">
    {/* Decorative background */}
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-indigo-600/5 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-purple-600/5 rounded-full blur-3xl" />
    </div>

    <div className="relative z-10">
      {/* Icon */}
      <div className="w-20 h-20 bg-gradient-to-br from-indigo-600/20 to-purple-600/20 border border-indigo-500/20 rounded-3xl flex items-center justify-center mb-6 mx-auto">
        <MessageSquare className="w-9 h-9 text-indigo-400" fill="currentColor" />
      </div>

      <h2 className="text-2xl font-bold text-white mb-2">
        Welcome back, <span className="gradient-text">{currentUser?.username}</span>!
      </h2>
      <p className="text-gray-500 text-sm max-w-sm leading-relaxed mb-6">
        Select a conversation from the sidebar to start chatting, or add new friends using their unique code.
      </p>

      {/* Quick tips */}
      <div className="flex flex-col gap-2 text-left max-w-xs mx-auto">
        {[
          { emoji: '💬', text: 'Click a conversation to open it' },
          { emoji: '👥', text: 'Add friends via Contacts tab' },
          { emoji: '🔗', text: 'Share your code to get found' },
        ].map(({ emoji, text }) => (
          <div key={text} className="flex items-center gap-3 bg-[#111118]/80 border border-white/5 rounded-xl px-4 py-2.5">
            <span className="text-base">{emoji}</span>
            <span className="text-sm text-gray-500">{text}</span>
          </div>
        ))}
      </div>
    </div>
  </div>
);
