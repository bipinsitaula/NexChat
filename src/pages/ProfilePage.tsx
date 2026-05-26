import React, { useState } from 'react';
import {
  Copy, Check, Edit2, Save, X, LogOut,
  Hash, MessageSquare, Users,
  Shield, Key, Bell, Moon, ChevronRight, Sparkles, EyeOff, Globe2,
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useChatStore } from '../store/chatStore';
import { Avatar } from '../components/Avatar';
import { Button } from '../components/Button';
import { format } from 'date-fns';
import type { ToastType } from '../components/Toast';

interface ProfilePageProps {
  addToast: (type: ToastType, title: string, message?: string) => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({ addToast }) => {
  const { currentUser, logout, updateProfile } = useAuthStore();
  const { contacts, getConversations } = useChatStore();

  const [codeCopied, setCodeCopied] = useState(false);
  const [isEditingBio, setIsEditingBio] = useState(false);
  const [bioValue, setBioValue] = useState(currentUser?.bio ?? '');
  const [activePanel, setActivePanel] = useState<'privacy' | 'password' | 'notifications' | 'appearance' | null>(null);
  const [notificationsEnabled, setNotificationsEnabled] = useState(
    () => localStorage.getItem('nexchat.notifications') !== 'off'
  );
  const [compactMode, setCompactMode] = useState(
    () => localStorage.getItem('nexchat.compactMode') === 'on'
  );

  if (!currentUser) return null;

  const conversations = getConversations();

  const handleCopyCode = () => {
    navigator.clipboard.writeText(currentUser.uniqueCode).then(() => {
      setCodeCopied(true);
      addToast('success', 'Code Copied!', `${currentUser.uniqueCode} is now in your clipboard`);
      setTimeout(() => setCodeCopied(false), 2500);
    });
  };

  const handleSaveBio = () => {
    void updateProfile({ bio: bioValue });
    setIsEditingBio(false);
    addToast('success', 'Profile Updated', 'Your bio has been saved.');
  };

  const handleStatusChange = async (status: typeof currentUser.status) => {
    try {
      await updateProfile({ status });
      addToast('success', 'Status Updated', `You are now ${status}.`);
    } catch (error) {
      addToast('error', 'Could Not Update Status', error instanceof Error ? error.message : 'Please try again.');
    }
  };

  const handlePasswordReset = () => {
    addToast(
      'info',
      'Password Reset',
      'Use Supabase Auth email templates for production password reset emails.'
    );
  };

  const toggleNotifications = () => {
    const next = !notificationsEnabled;
    setNotificationsEnabled(next);
    localStorage.setItem('nexchat.notifications', next ? 'on' : 'off');
    addToast('success', 'Notifications Updated', next ? 'Notifications enabled.' : 'Notifications muted.');
  };

  const toggleCompactMode = () => {
    const next = !compactMode;
    setCompactMode(next);
    localStorage.setItem('nexchat.compactMode', next ? 'on' : 'off');
    addToast('success', 'Appearance Updated', next ? 'Compact mode enabled.' : 'Comfortable mode enabled.');
  };

  const statsItems = [
    { label: 'Contacts', value: contacts.length, icon: Users },
    { label: 'Chats', value: conversations.length, icon: MessageSquare },
    { label: 'Status', value: 'Active', icon: Sparkles },
  ];

  const settingsItems = [
    { id: 'privacy' as const, icon: Shield, label: 'Privacy & Security', desc: 'Manage your privacy settings' },
    { id: 'password' as const, icon: Key, label: 'Change Password', desc: 'Update your account password' },
    { id: 'notifications' as const, icon: Bell, label: 'Notifications', desc: 'Customize alert preferences' },
    { id: 'appearance' as const, icon: Moon, label: 'Appearance', desc: 'Dark mode & display settings' },
  ];

  return (
    <div className="flex-1 overflow-y-auto bg-[#0d0d14]">
      <div className="max-w-2xl mx-auto p-6">
        {/* Profile Card */}
        <div className="bg-[#111118] border border-white/5 rounded-3xl overflow-hidden mb-5 animate-fade-in-up">
          {/* Banner */}
          <div className="h-28 bg-gradient-to-br from-indigo-900/60 via-purple-900/40 to-indigo-800/60 relative">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(99,102,241,0.3),transparent_60%)]" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,rgba(139,92,246,0.2),transparent_60%)]" />
          </div>

          <div className="px-6 pb-6">
            {/* Avatar */}
            <div className="relative -mt-10 mb-4 flex items-end justify-between">
              <div className="relative">
                <Avatar
                  username={currentUser.username}
                  userId={currentUser.id}
                  size="xl"
                  showStatus
                  status={currentUser.status}
                  className="ring-4 ring-[#111118]"
                />
                <button
                  className="absolute bottom-1 right-1 w-6 h-6 bg-indigo-600 rounded-full flex items-center justify-center shadow-md cursor-pointer hover:bg-indigo-500 transition-colors"
                  title="Change avatar"
                  onClick={() => addToast('info', 'Avatar Editing', 'Avatar upload storage can be added next with Supabase Storage.')}
                >
                  <Edit2 className="w-3 h-3 text-white" />
                </button>
              </div>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => void logout()}
                leftIcon={<LogOut className="w-4 h-4" />}
                className="text-gray-500 hover:text-red-400"
              >
                Sign Out
              </Button>
            </div>

            {/* Name & username */}
            <div className="mb-4">
              <h2 className="text-2xl font-bold text-white">{currentUser.username}</h2>
              <p className="text-gray-500 text-sm mt-0.5 capitalize">
                {currentUser.status} · Member since{' '}
                {currentUser.createdAt ? format(new Date(currentUser.createdAt), 'MMMM yyyy') : 'Recently'}
              </p>
            </div>

            {/* Unique Code */}
            <div className="bg-[#1a1a24] border border-indigo-500/20 rounded-2xl p-4 mb-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Hash className="w-4 h-4 text-indigo-400" fill="currentColor" />
                  <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Your Unique Code</span>
                </div>
                <span className="text-xs text-gray-600">Share to get found</span>
              </div>

              <div className="flex items-center gap-3">
                <code className="text-2xl font-bold font-mono tracking-widest gradient-text flex-1">
                  {currentUser.uniqueCode}
                </code>

                <button
                  onClick={handleCopyCode}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer ${
                    codeCopied
                      ? 'bg-green-600/20 border border-green-500/30 text-green-400'
                      : 'bg-indigo-600/20 border border-indigo-500/30 text-indigo-400 hover:bg-indigo-600/30'
                  }`}
                >
                  {codeCopied ? (
                    <><Check className="w-3.5 h-3.5" /> Copied!</>
                  ) : (
                    <><Copy className="w-3.5 h-3.5" /> Copy</>
                  )}
                </button>
              </div>

              <p className="text-xs text-gray-600 mt-2">
                Friends can add you using this code in the Contacts section.
              </p>
            </div>

            {/* Bio */}
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Bio</span>
                {!isEditingBio ? (
                  <button
                    onClick={() => { setIsEditingBio(true); setBioValue(currentUser.bio ?? ''); }}
                    className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Edit2 className="w-3 h-3" /> Edit
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <button onClick={handleSaveBio} className="text-xs text-green-400 hover:text-green-300 flex items-center gap-1 cursor-pointer">
                      <Save className="w-3 h-3" /> Save
                    </button>
                    <button onClick={() => setIsEditingBio(false)} className="text-xs text-gray-500 hover:text-gray-300 flex items-center gap-1 cursor-pointer">
                      <X className="w-3 h-3" /> Cancel
                    </button>
                  </div>
                )}
              </div>

              {isEditingBio ? (
                <textarea
                  value={bioValue}
                  onChange={e => setBioValue(e.target.value)}
                  placeholder="Tell others about yourself..."
                  maxLength={150}
                  rows={3}
                  className="w-full bg-[#1a1a24] border border-indigo-500/30 rounded-xl px-4 py-3 text-sm text-gray-200 placeholder-gray-600 resize-none focus:outline-none focus:ring-1 focus:ring-indigo-500/30 transition-all"
                  autoFocus
                />
              ) : (
                <p className="text-sm text-gray-400 leading-relaxed">
                  {currentUser.bio || <span className="text-gray-600 italic">No bio yet. Click edit to add one.</span>}
                </p>
              )}
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-3">
              {statsItems.map(({ label, value, icon: Icon }) => (
                <div key={label} className="bg-[#1a1a24] rounded-xl p-3 text-center border border-white/4">
                  <Icon className="w-4 h-4 text-indigo-400 mx-auto mb-1" fill="currentColor" />
                  <p className="text-lg font-bold text-white">{value}</p>
                  <p className="text-xs text-gray-600">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Settings */}
        <div className="bg-[#111118] border border-white/5 rounded-3xl overflow-hidden animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
          <div className="px-6 pt-5 pb-3">
            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider">Settings</h3>
          </div>

          <div className="px-3 pb-3">
            {settingsItems.map(({ id, icon: Icon, label, desc }, idx) => (
              <button
                key={label}
                onClick={() => setActivePanel(activePanel === id ? null : id)}
                className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl hover:bg-white/4 transition-all duration-200 cursor-pointer group text-left ${
                  idx < settingsItems.length - 1 ? 'mb-1' : ''
                }`}
              >
                <div className="w-9 h-9 bg-[#1a1a24] rounded-xl flex items-center justify-center flex-shrink-0 group-hover:bg-indigo-600/10 transition-colors">
                  <Icon className="w-4 h-4 text-gray-500 group-hover:text-indigo-400 transition-colors" fill="currentColor" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-200">{label}</p>
                  <p className="text-xs text-gray-600">{desc}</p>
                </div>
                <ChevronRight className={`w-4 h-4 text-gray-700 group-hover:text-gray-500 transition-transform flex-shrink-0 ${
                  activePanel === id ? 'rotate-90' : ''
                }`} />
              </button>
            ))}
          </div>
        </div>

        {activePanel && (
          <div className="mt-5 bg-[#111118] border border-white/5 rounded-3xl p-5 animate-fade-in-up">
            {activePanel === 'privacy' && (
              <div>
                <h3 className="text-sm font-bold text-gray-300 mb-4">Privacy & Security</h3>
                <div className="grid grid-cols-1 gap-3">
                  <SettingRow
                    icon={<Globe2 className="w-4 h-4" />}
                    title="Profile discoverability"
                    description="Your unique code can be used by authenticated users to send requests."
                    value="Enabled"
                  />
                  <SettingRow
                    icon={<EyeOff className="w-4 h-4" />}
                    title="Message privacy"
                    description="Messages are readable only by sender and receiver through RLS policies."
                    value="Protected"
                  />
                </div>
              </div>
            )}

            {activePanel === 'password' && (
              <div>
                <h3 className="text-sm font-bold text-gray-300 mb-4">Change Password</h3>
                <p className="text-sm text-gray-500 leading-relaxed mb-4">
                  Password changes should be handled through Supabase Auth recovery links in production.
                </p>
                <Button variant="outline" leftIcon={<Key className="w-4 h-4" />} onClick={handlePasswordReset}>
                  Start Reset Flow
                </Button>
              </div>
            )}

            {activePanel === 'notifications' && (
              <div>
                <h3 className="text-sm font-bold text-gray-300 mb-4">Notifications</h3>
                <ToggleRow
                  title="In-app notifications"
                  description="Show toast alerts for account and contact actions."
                  checked={notificationsEnabled}
                  onChange={toggleNotifications}
                />
              </div>
            )}

            {activePanel === 'appearance' && (
              <div>
                <h3 className="text-sm font-bold text-gray-300 mb-4">Appearance</h3>
                <div className="flex flex-col gap-3">
                  <ToggleRow
                    title="Compact mode"
                    description="Prefer denser controls and profile spacing."
                    checked={compactMode}
                    onChange={toggleCompactMode}
                  />
                  <div className="pt-3 border-t border-white/5">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Status</p>
                    <div className="flex flex-wrap gap-2">
                      {(['online', 'away', 'offline'] as const).map(status => (
                        <button
                          key={status}
                          onClick={() => void handleStatusChange(status)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors cursor-pointer ${
                            currentUser.status === status
                              ? 'bg-indigo-600 text-white'
                              : 'bg-[#1a1a24] text-gray-400 hover:text-white hover:bg-[#252535]'
                          }`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Danger zone */}
        <div className="mt-5 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
          <Button
            variant="danger"
            fullWidth
            size="lg"
            leftIcon={<LogOut className="w-4 h-4" fill="white" />}
            onClick={() => void logout()}
          >
            Sign Out of NexChat
          </Button>
          <p className="text-center text-xs text-gray-700 mt-3">
            NexChat v1.0.0 · Made with ❤️
          </p>
        </div>
      </div>
    </div>
  );
};

interface SettingRowProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  value: string;
}

const SettingRow: React.FC<SettingRowProps> = ({ icon, title, description, value }) => (
  <div className="flex items-center gap-3 bg-[#1a1a24] border border-white/5 rounded-xl p-4">
    <div className="w-9 h-9 rounded-xl bg-indigo-600/10 text-indigo-400 flex items-center justify-center flex-shrink-0">
      {icon}
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-sm font-medium text-gray-200">{title}</p>
      <p className="text-xs text-gray-600 leading-relaxed">{description}</p>
    </div>
    <span className="text-xs text-green-400 font-medium">{value}</span>
  </div>
);

interface ToggleRowProps {
  title: string;
  description: string;
  checked: boolean;
  onChange: () => void;
}

const ToggleRow: React.FC<ToggleRowProps> = ({ title, description, checked, onChange }) => (
  <button
    onClick={onChange}
    className="w-full flex items-center justify-between gap-4 bg-[#1a1a24] border border-white/5 rounded-xl p-4 text-left cursor-pointer hover:bg-[#202031] transition-colors"
  >
    <span>
      <span className="block text-sm font-medium text-gray-200">{title}</span>
      <span className="block text-xs text-gray-600 leading-relaxed">{description}</span>
    </span>
    <span className={`relative w-11 h-6 rounded-full transition-colors flex-shrink-0 ${
      checked ? 'bg-indigo-600' : 'bg-[#3a3a52]'
    }`}>
      <span className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
        checked ? 'translate-x-5' : ''
      }`} />
    </span>
  </button>
);
