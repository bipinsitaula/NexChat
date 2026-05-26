import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Send, ArrowLeft, Phone, Video, MoreVertical,
  Check, CheckCheck, SmilePlus, Paperclip, Mic,
  ChevronDown, Info,
} from 'lucide-react';
import { useChatStore } from '../store/chatStore';
import { useAuthStore } from '../store/authStore';
import { Avatar } from './Avatar';
import { format, isToday, isYesterday } from 'date-fns';

interface ChatWindowProps {
  contactId: string;
  onBack?: () => void;
}

const TypingIndicator = () => (
  <div className="flex items-end gap-3 animate-fade-in">
    <div className="w-2 h-2" />
    <div className="bg-[#1e1e2a] border border-white/5 rounded-2xl rounded-bl-sm px-4 py-3">
      <div className="flex items-center gap-1">
        <div className="typing-dot w-2 h-2 bg-gray-500 rounded-full" />
        <div className="typing-dot w-2 h-2 bg-gray-500 rounded-full" />
        <div className="typing-dot w-2 h-2 bg-gray-500 rounded-full" />
      </div>
    </div>
  </div>
);

const MessageBubble: React.FC<{
  content: string;
  isMine: boolean;
  seen: boolean;
  time: string;
  showAvatar?: boolean;
  username?: string;
  userId?: string;
}> = ({ content, isMine, seen, time, showAvatar, username, userId }) => (
  <div className={`flex items-end gap-2 group ${isMine ? 'flex-row-reverse' : 'flex-row'} animate-fade-in-up`}>
    {/* Avatar spacer or real avatar */}
    {!isMine ? (
      <div className="w-7 flex-shrink-0">
        {showAvatar && username && userId && (
          <Avatar username={username} userId={userId} size="xs" />
        )}
      </div>
    ) : (
      <div className="w-2" />
    )}

    <div className={`flex flex-col gap-1 max-w-[70%] ${isMine ? 'items-end' : 'items-start'}`}>
      <div
        className={`relative px-4 py-2.5 rounded-2xl text-sm leading-relaxed shadow-md ${
          isMine
            ? 'bg-indigo-600 text-white rounded-br-sm'
            : 'bg-[#1e1e2a] border border-white/5 text-gray-100 rounded-bl-sm'
        }`}
      >
        {content}
      </div>

      {/* Meta: time + seen */}
      <div className={`flex items-center gap-1 px-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200 ${isMine ? 'flex-row-reverse' : 'flex-row'}`}>
        <span className="text-[10px] text-gray-600">{time}</span>
        {isMine && (
          seen
            ? <CheckCheck className="w-3 h-3 text-indigo-400" />
            : <Check className="w-3 h-3 text-gray-600" />
        )}
      </div>
    </div>
  </div>
);

function formatGroupDate(dateStr: string): string {
  const d = new Date(dateStr);
  if (isToday(d)) return 'Today';
  if (isYesterday(d)) return 'Yesterday';
  return format(d, 'MMMM d, yyyy');
}

export const ChatWindow: React.FC<ChatWindowProps> = ({ contactId, onBack }) => {
  const [inputText, setInputText] = useState('');
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const { contacts, sendMessage, getActiveMessages, typingUsers, isLoadingMessages } = useChatStore();
  const { currentUser } = useAuthStore();

  const contact = contacts.find(c => c.id === contactId);
  const messages = getActiveMessages();
  const isTyping = typingUsers[contactId];

  const scrollToBottom = useCallback((smooth = true) => {
    messagesEndRef.current?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' });
  }, []);

  useEffect(() => {
    scrollToBottom(false);
  }, [contactId, scrollToBottom]);

  useEffect(() => {
    scrollToBottom(true);
  }, [messages.length, isTyping, scrollToBottom]);

  const handleScroll = () => {
    const container = messagesContainerRef.current;
    if (!container) return;
    const { scrollTop, scrollHeight, clientHeight } = container;
    setShowScrollBtn(scrollHeight - scrollTop - clientHeight > 150);
  };

  const handleSend = () => {
    const text = inputText.trim();
    if (!text) return;
    setInputText('');
    void sendMessage(contactId, text);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Auto-resize textarea
  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputText(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
  };

  // Group messages by date
  const groupedMessages = messages.reduce<{ date: string; items: typeof messages }[]>((acc, msg) => {
    const date = formatGroupDate(msg.createdAt);
    const last = acc[acc.length - 1];
    if (last && last.date === date) {
      last.items.push(msg);
    } else {
      acc.push({ date, items: [msg] });
    }
    return acc;
  }, []);

  if (!contact) return null;

  const statusLabel = {
    online: 'Online',
    offline: 'Offline',
    away: 'Away',
  }[contact.status];

  const statusColor = {
    online: 'text-green-400',
    offline: 'text-gray-500',
    away: 'text-amber-400',
  }[contact.status];

  return (
    <div className="flex-1 flex flex-col bg-[#0d0d14] min-w-0">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3.5 bg-[#111118] border-b border-white/5 shadow-sm flex-shrink-0">
        {onBack && (
          <button
            onClick={onBack}
            className="text-gray-400 hover:text-white p-1.5 rounded-lg hover:bg-white/5 transition-all cursor-pointer md:hidden"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        )}

        <Avatar username={contact.username} userId={contact.id} size="sm" showStatus status={contact.status} />

        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-white truncate">{contact.username}</h3>
          <p className={`text-xs font-medium ${statusColor}`}>
            {isTyping ? (
              <span className="text-indigo-400">typing...</span>
            ) : statusLabel}
          </p>
        </div>

        <div className="flex items-center gap-1">
          <button className="p-2 rounded-xl text-gray-500 hover:text-white hover:bg-white/5 transition-all cursor-pointer" title="Voice call">
            <Phone className="w-4 h-4" fill="currentColor" />
          </button>
          <button className="p-2 rounded-xl text-gray-500 hover:text-white hover:bg-white/5 transition-all cursor-pointer" title="Video call">
            <Video className="w-4 h-4" fill="currentColor" />
          </button>
          <button className="p-2 rounded-xl text-gray-500 hover:text-white hover:bg-white/5 transition-all cursor-pointer" title="User info">
            <Info className="w-4 h-4" fill="currentColor" />
          </button>
          <button className="p-2 rounded-xl text-gray-500 hover:text-white hover:bg-white/5 transition-all cursor-pointer" title="More options">
            <MoreVertical className="w-4 h-4" fill="currentColor" />
          </button>
        </div>
      </div>

      {/* Messages area */}
      <div
        ref={messagesContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-1"
      >
        {isLoadingMessages ? (
          <div className="flex flex-col gap-3 animate-pulse">
            {[...Array(5)].map((_, i) => (
              <div key={i} className={`flex ${i % 2 === 0 ? 'justify-start' : 'justify-end'}`}>
                <div className={`h-10 rounded-2xl shimmer ${i % 2 === 0 ? 'w-48' : 'w-36'}`} />
              </div>
            ))}
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center flex-1 gap-3 text-center">
            <div className="w-16 h-16 bg-indigo-600/10 border border-indigo-500/20 rounded-2xl flex items-center justify-center">
              <Avatar username={contact.username} userId={contact.id} size="lg" />
            </div>
            <div>
              <p className="text-gray-300 font-semibold">{contact.username}</p>
              <p className="text-gray-600 text-sm mt-1">Start a conversation!</p>
            </div>
          </div>
        ) : (
          <>
            {groupedMessages.map(({ date, items }) => (
              <div key={date}>
                {/* Date separator */}
                <div className="flex items-center gap-3 my-4">
                  <div className="flex-1 h-px bg-white/5" />
                  <span className="text-[10px] text-gray-600 font-semibold uppercase tracking-wider px-2">
                    {date}
                  </span>
                  <div className="flex-1 h-px bg-white/5" />
                </div>

                {/* Messages in group */}
                <div className="flex flex-col gap-1">
                  {items.map((msg, idx) => {
                    const isMine = msg.senderId === currentUser?.id;
                    const nextMsg = items[idx + 1];
                    const showAvatar = !isMine && (!nextMsg || nextMsg.senderId !== msg.senderId);
                    const time = format(new Date(msg.createdAt), 'h:mm a');

                    return (
                      <MessageBubble
                        key={msg.id}
                        content={msg.content}
                        isMine={isMine}
                        seen={msg.seen}
                        time={time}
                        showAvatar={showAvatar}
                        username={contact.username}
                        userId={contact.id}
                      />
                    );
                  })}
                </div>
              </div>
            ))}

            {/* Typing indicator */}
            {isTyping && <TypingIndicator />}
          </>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Scroll to bottom button */}
      {showScrollBtn && (
        <button
          onClick={() => scrollToBottom(true)}
          className="absolute bottom-24 right-6 w-9 h-9 bg-indigo-600 text-white rounded-full shadow-lg flex items-center justify-center cursor-pointer hover:bg-indigo-500 transition-colors animate-fade-in"
        >
          <ChevronDown className="w-5 h-5" fill="currentColor" />
        </button>
      )}

      {/* Input area */}
      <div className="px-4 py-3 bg-[#111118] border-t border-white/5 flex-shrink-0">
        <div className="flex items-end gap-2 bg-[#1a1a24] border border-white/5 rounded-2xl px-4 py-2 focus-within:border-indigo-500/40 focus-within:ring-1 focus-within:ring-indigo-500/10 transition-all duration-200">
          <button className="text-gray-600 hover:text-gray-400 transition-colors p-1 cursor-pointer flex-shrink-0 mb-0.5" title="Attach">
            <Paperclip className="w-4 h-4" />
          </button>

          <textarea
            ref={inputRef}
            rows={1}
            value={inputText}
            onChange={handleInput}
            onKeyDown={handleKeyDown}
            placeholder={`Message ${contact.username}...`}
            className="flex-1 bg-transparent text-gray-100 text-sm placeholder-gray-600 resize-none focus:outline-none py-1 leading-relaxed max-h-32"
            style={{ height: '36px' }}
          />

          <div className="flex items-center gap-1 flex-shrink-0 mb-0.5">
            <button className="text-gray-600 hover:text-gray-400 transition-colors p-1 cursor-pointer" title="Emoji">
              <SmilePlus className="w-4 h-4" />
            </button>
            <button className="text-gray-600 hover:text-gray-400 transition-colors p-1 cursor-pointer" title="Voice message">
              <Mic className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={handleSend}
            disabled={!inputText.trim()}
            className={`w-9 h-9 flex-shrink-0 rounded-xl flex items-center justify-center transition-all duration-200 cursor-pointer ${
              inputText.trim()
                ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-900/40'
                : 'bg-[#252535] text-gray-600 cursor-not-allowed'
            }`}
          >
            <Send className="w-4 h-4" fill="currentColor" />
          </button>
        </div>

        <p className="text-[10px] text-gray-700 text-center mt-2">
          Press Enter to send · Shift+Enter for new line
        </p>
      </div>
    </div>
  );
};
