import React, { useState, useEffect } from 'react';
import { X, Hash, Copy, Check } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

export const WelcomeBanner: React.FC = () => {
  const { currentUser } = useAuthStore();
  const [visible, setVisible] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const timeout = setTimeout(() => setVisible(true), 600);
    const hide = setTimeout(() => setVisible(false), 8000);
    return () => { clearTimeout(timeout); clearTimeout(hide); };
  }, []);

  const handleCopy = () => {
    if (!currentUser) return;
    navigator.clipboard.writeText(currentUser.uniqueCode).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  if (!visible || !currentUser) return null;

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 animate-fade-in-up">
      <div className="glass rounded-2xl px-5 py-3.5 flex items-center gap-4 shadow-2xl border border-indigo-500/20 min-w-80">
        {/* Glow */}
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-indigo-600/10 to-purple-600/10 pointer-events-none" />

        <div className="w-8 h-8 bg-indigo-600/20 rounded-xl flex items-center justify-center flex-shrink-0">
          <span className="text-lg">👋</span>
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-white">
            Welcome back, {currentUser.username}!
          </p>
          <div className="flex items-center gap-1.5 mt-0.5">
            <Hash className="w-3 h-3 text-indigo-400" fill="currentColor" />
            <code className="text-xs font-mono text-indigo-300">{currentUser.uniqueCode}</code>
            <button
              onClick={handleCopy}
              className="ml-1 text-gray-500 hover:text-indigo-300 transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
            </button>
          </div>
        </div>

        <button
          onClick={() => setVisible(false)}
          className="text-gray-600 hover:text-gray-300 transition-colors cursor-pointer flex-shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
