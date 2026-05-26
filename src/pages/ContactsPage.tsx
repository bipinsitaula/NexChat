import React, { useState } from 'react';
import {
  UserPlus, Search, Check, X, Clock,
  UserCheck, Hash, MessageSquare,
  Users, ChevronRight,
} from 'lucide-react';
import { useChatStore } from '../store/chatStore';
import { useAuthStore } from '../store/authStore';
import { Avatar } from '../components/Avatar';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import type { ToastType } from '../components/Toast';

interface ContactsPageProps {
  onStartChat: (contactId: string) => void;
  addToast: (type: ToastType, title: string, message?: string) => void;
}

export const ContactsPage: React.FC<ContactsPageProps> = ({ onStartChat, addToast }) => {
  const [addCode, setAddCode] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [activeTab, setActiveTab] = useState<'contacts' | 'requests' | 'add'>('contacts');

  const { contacts, friendRequests, sendFriendRequest, acceptFriendRequest, declineFriendRequest } = useChatStore();
  const { currentUser } = useAuthStore();

  const pendingIncoming = friendRequests.filter(r =>
    r.status === 'pending' && r.to.id === currentUser?.id
  );

  const filteredContacts = contacts.filter(c =>
    c.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.uniqueCode.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddFriend = async () => {
    if (!addCode.trim()) return;
    setIsAdding(true);
    try {
      const result = await sendFriendRequest(addCode.trim().toUpperCase());
      if (result.success) {
        addToast('success', 'Request Sent!', result.message);
        setAddCode('');
        setActiveTab('contacts');
      } else {
        addToast('error', 'Could Not Send Request', result.message);
      }
    } finally {
      setIsAdding(false);
    }
  };

  const statusColor = {
    online: 'bg-green-500',
    offline: 'bg-gray-500',
    away: 'bg-amber-500',
  };

  const statusLabel = {
    online: 'Online',
    offline: 'Offline',
    away: 'Away',
  };

  const tabs = [
    { id: 'contacts' as const, label: 'Contacts', count: contacts.length, icon: Users },
    { id: 'requests' as const, label: 'Requests', count: pendingIncoming.length, icon: Clock },
    { id: 'add' as const, label: 'Add Friend', count: 0, icon: UserPlus },
  ];

  return (
    <div className="flex-1 flex flex-col bg-[#0d0d14] overflow-hidden">
      {/* Header */}
      <div className="px-6 pt-6 pb-4 bg-[#111118] border-b border-white/5">
        <h1 className="text-xl font-bold text-white mb-4">Contacts</h1>

        {/* Tabs */}
        <div className="flex gap-1">
          {tabs.map(({ id, label, count, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer ${
                activeTab === id
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-gray-500 hover:text-gray-200 hover:bg-white/5'
              }`}
            >
              <Icon className="w-4 h-4" fill={activeTab === id ? 'white' : 'none'} />
              {label}
              {count > 0 && (
                <span className={`min-w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center px-1 ${
                  activeTab === id ? 'bg-white/20 text-white' : 'bg-indigo-600/80 text-white'
                }`}>
                  {count}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {/* Contacts Tab */}
        {activeTab === 'contacts' && (
          <div className="animate-fade-in-up">
            {/* Search */}
            <div className="relative mb-5">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                type="text"
                placeholder="Search by name or code..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full bg-[#1a1a24] border border-white/5 rounded-xl pl-9 pr-4 py-2.5 text-sm text-gray-300 placeholder-gray-600 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/20 transition-all"
              />
            </div>

            {filteredContacts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="w-16 h-16 bg-[#1a1a24] rounded-2xl flex items-center justify-center mb-4">
                  <Users className="w-7 h-7 text-gray-600" fill="currentColor" />
                </div>
                <p className="text-gray-400 font-medium">No contacts found</p>
                <p className="text-gray-600 text-sm mt-1">Add friends using their unique code</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-4"
                  leftIcon={<UserPlus className="w-4 h-4" />}
                  onClick={() => setActiveTab('add')}
                >
                  Add a Friend
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-2">
                {filteredContacts.map(contact => (
                  <div
                    key={contact.id}
                    className="flex items-center gap-4 bg-[#111118] border border-white/5 rounded-2xl p-4 hover:border-indigo-500/20 hover:bg-[#141420] transition-all duration-200 group"
                  >
                    <div className="relative flex-shrink-0">
                      <Avatar username={contact.username} userId={contact.id} size="md" />
                      <span className={`absolute bottom-0 right-0 w-3 h-3 ${statusColor[contact.status]} rounded-full border-2 border-[#111118]`} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-sm font-semibold text-white">{contact.username}</span>
                        <span className={`text-xs font-medium ${
                          contact.status === 'online' ? 'text-green-400' :
                          contact.status === 'away' ? 'text-amber-400' : 'text-gray-500'
                        }`}>
                          {statusLabel[contact.status]}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Hash className="w-3 h-3 text-indigo-500" fill="currentColor" />
                        <span className="text-xs text-indigo-400 font-mono font-medium">{contact.uniqueCode}</span>
                      </div>
                      {contact.bio && (
                        <p className="text-xs text-gray-600 mt-0.5 truncate">{contact.bio}</p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="primary"
                        size="sm"
                        leftIcon={<MessageSquare className="w-3 h-3" fill="white" />}
                        onClick={() => onStartChat(contact.id)}
                      >
                        Chat
                      </Button>
                    </div>

                    <ChevronRight className="w-4 h-4 text-gray-700 group-hover:text-gray-500 transition-colors flex-shrink-0" />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Requests Tab */}
        {activeTab === 'requests' && (
          <div className="animate-fade-in-up">
            {pendingIncoming.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="w-16 h-16 bg-[#1a1a24] rounded-2xl flex items-center justify-center mb-4">
                  <UserCheck className="w-7 h-7 text-gray-600" fill="currentColor" />
                </div>
                <p className="text-gray-400 font-medium">No pending requests</p>
                <p className="text-gray-600 text-sm mt-1">Friend requests will appear here</p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <p className="text-xs text-gray-600 font-semibold uppercase tracking-wider mb-2">
                  {pendingIncoming.length} Pending Request{pendingIncoming.length !== 1 ? 's' : ''}
                </p>
                {pendingIncoming.map(req => (
                  <div
                    key={req.id}
                    className="flex items-center gap-4 bg-[#111118] border border-white/5 rounded-2xl p-4 animate-fade-in"
                  >
                    <Avatar username={req.from.username} userId={req.from.id} size="md" />

                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-white">{req.from.username}</p>
                      <div className="flex items-center gap-1 mt-0.5">
                        <Hash className="w-3 h-3 text-indigo-500" fill="currentColor" />
                        <span className="text-xs text-indigo-400 font-mono">{req.from.uniqueCode}</span>
                      </div>
                      <p className="text-xs text-gray-600 mt-0.5 flex items-center gap-1">
                        <Clock className="w-3 h-3" fill="currentColor" />
                        Wants to connect with you
                      </p>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button
                        onClick={async () => {
                          try {
                            await acceptFriendRequest(req.id);
                            addToast('success', 'Request Accepted', `${req.from.username} is now in your contacts!`);
                            setActiveTab('contacts');
                          } catch (error) {
                            addToast(
                              'error',
                              'Could Not Accept Request',
                              error instanceof Error ? error.message : 'Please try again.'
                            );
                          }
                        }}
                        className="w-9 h-9 bg-green-600 hover:bg-green-500 text-white rounded-xl flex items-center justify-center transition-colors cursor-pointer shadow-md"
                        title="Accept"
                      >
                        <Check className="w-4 h-4" strokeWidth={2.5} />
                      </button>
                      <button
                        onClick={async () => {
                          try {
                            await declineFriendRequest(req.id);
                            addToast('info', 'Request Declined', `You declined ${req.from.username}'s request.`);
                          } catch (error) {
                            addToast(
                              'error',
                              'Could Not Decline Request',
                              error instanceof Error ? error.message : 'Please try again.'
                            );
                          }
                        }}
                        className="w-9 h-9 bg-[#252535] hover:bg-red-600/80 text-gray-400 hover:text-white rounded-xl flex items-center justify-center transition-all cursor-pointer"
                        title="Decline"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Add Friend Tab */}
        {activeTab === 'add' && (
          <div className="animate-fade-in-up max-w-md">
            <div className="bg-[#111118] border border-white/5 rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-indigo-600/20 rounded-xl flex items-center justify-center border border-indigo-500/20">
                  <UserPlus className="w-5 h-5 text-indigo-400" fill="currentColor" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-white">Add by Code</h3>
                  <p className="text-xs text-gray-500">Enter a user's unique ID code</p>
                </div>
              </div>

              <div className="flex flex-col gap-4">
                <Input
                  label="User ID Code"
                  placeholder="e.g. ALEX2847"
                  value={addCode}
                  onChange={e => setAddCode(e.target.value.toUpperCase())}
                  leftIcon={<Hash className="w-4 h-4" />}
                  className="font-mono uppercase tracking-widest"
                  onKeyDown={e => e.key === 'Enter' && handleAddFriend()}
                />

                <Button
                  variant="primary"
                  fullWidth
                  isLoading={isAdding}
                  onClick={handleAddFriend}
                  leftIcon={<UserPlus className="w-4 h-4" fill="white" />}
                >
                  Send Friend Request
                </Button>
              </div>

              {/* Sample codes hint */}
              <div className="mt-5 pt-4 border-t border-white/5">
                <p className="text-xs text-gray-600 leading-relaxed">
                  Ask a friend to copy their code from Profile, then paste it here.
                </p>
              </div>
            </div>

            {/* Info card */}
            <div className="mt-4 bg-indigo-950/30 border border-indigo-500/15 rounded-2xl p-4">
              <p className="text-xs text-indigo-300 font-medium mb-1">💡 How it works</p>
              <p className="text-xs text-gray-500 leading-relaxed">
                Every NexChat user gets a unique 8-character code. Share your code with friends, or ask for theirs to connect instantly.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
