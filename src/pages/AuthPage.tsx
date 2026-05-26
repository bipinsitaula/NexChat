import React, { useState } from 'react';
import {
  MessageSquare, User, Lock, Eye, EyeOff,
  ArrowRight, Sparkles, Shield, Zap
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import type { AuthMode } from '../types';
import { Button } from '../components/Button';
import { Input } from '../components/Input';

const features = [
  { icon: Zap, label: 'Real-Time Messaging', desc: 'Instant delivery via Supabase Realtime' },
  { icon: Shield, label: 'Secure Auth', desc: 'Supabase Auth protected sessions' },
  { icon: Sparkles, label: 'Unique User Codes', desc: 'Find friends by ID code' },
];

interface AuthPageProps {
  onSuccess: () => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({ onSuccess }) => {
  const [mode, setMode] = useState<AuthMode>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ username?: string; password?: string }>({});

  const { login, register, isLoading, error, clearError } = useAuthStore();

  const validate = () => {
    const errors: typeof fieldErrors = {};
    if (!username.trim()) errors.username = 'Username is required';
    else if (username.length < 3) errors.username = 'Must be at least 3 characters';
    if (!password) errors.password = 'Password is required';
    else if (password.length < 6) errors.password = 'Must be at least 6 characters';
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    if (!validate()) return;

    try {
      if (mode === 'login') {
        await login(username.trim().toLowerCase(), password);
      } else {
        await register(username.trim().toLowerCase(), password);
      }
      onSuccess();
    } catch {
      // error is set in store
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex">
      {/* Left panel - branding */}
      <div className="hidden lg:flex flex-col justify-between w-[480px] bg-gradient-to-br from-[#111118] via-[#141430] to-[#0d0d1a] p-12 border-r border-white/5">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-900/50">
            <MessageSquare className="w-5 h-5 text-white" fill="white" />
          </div>
          <span className="text-xl font-bold text-white">NexChat</span>
        </div>

        {/* Hero text */}
        <div>
          <h1 className="text-4xl font-extrabold text-white leading-tight mb-4">
            Connect with
            <br />
            <span className="gradient-text">anyone, instantly.</span>
          </h1>
          <p className="text-gray-400 text-lg leading-relaxed mb-10">
            A modern messaging platform where your unique code is your identity. No email needed.
          </p>

          <div className="flex flex-col gap-5">
            {features.map(({ icon: Icon, label, desc }) => (
              <div key={label} className="flex items-center gap-4">
                <div className="w-10 h-10 bg-indigo-500/10 border border-indigo-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Icon className="w-5 h-5 text-indigo-400" fill="currentColor" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-200">{label}</p>
                  <p className="text-xs text-gray-500">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom decoration */}
        <div className="text-xs text-gray-600">
          © 2025 NexChat · Real-Time Messaging Platform
        </div>
      </div>

      {/* Right panel - form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md animate-fade-in-up">
          {/* Mobile logo */}
          <div className="flex items-center gap-3 mb-8 lg:hidden">
            <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center">
              <MessageSquare className="w-4 h-4 text-white" fill="white" />
            </div>
            <span className="text-lg font-bold text-white">NexChat</span>
          </div>

          {/* Card */}
          <div className="bg-[#111118] border border-white/5 rounded-2xl p-8 shadow-2xl">
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-white mb-1">
                {mode === 'login' ? 'Welcome back 👋' : 'Create account'}
              </h2>
              <p className="text-gray-500 text-sm">
                {mode === 'login'
                  ? 'Sign in to continue to NexChat'
                  : 'Join NexChat and get your unique code'}
              </p>
            </div>

            {/* Tab switcher */}
            <div className="flex bg-[#1a1a24] rounded-xl p-1 mb-6">
              {(['login', 'register'] as AuthMode[]).map(m => (
                <button
                  key={m}
                  onClick={() => { setMode(m); clearError(); setFieldErrors({}); }}
                  className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all duration-200 cursor-pointer ${
                    mode === m
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-900/50'
                      : 'text-gray-500 hover:text-gray-300'
                  }`}
                >
                  {m === 'login' ? 'Sign In' : 'Register'}
                </button>
              ))}
            </div>

            {/* Error banner */}
            {error && (
              <div className="mb-4 p-3 bg-red-950/50 border border-red-800/50 rounded-xl flex items-center gap-2 animate-fade-in">
                <svg className="w-4 h-4 text-red-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                <p className="text-sm text-red-300">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <Input
                label="Username"
                placeholder="e.g. alexchen"
                value={username}
                onChange={e => { setUsername(e.target.value); setFieldErrors(p => ({ ...p, username: undefined })); }}
                error={fieldErrors.username}
                leftIcon={<User className="w-4 h-4" />}
                autoComplete="username"
                autoFocus
              />

              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Min. 6 characters"
                value={password}
                onChange={e => { setPassword(e.target.value); setFieldErrors(p => ({ ...p, password: undefined })); }}
                error={fieldErrors.password}
                leftIcon={<Lock className="w-4 h-4" />}
                rightElement={
                  <button
                    type="button"
                    onClick={() => setShowPassword(s => !s)}
                    className="text-gray-500 hover:text-gray-300 transition-colors cursor-pointer"
                  >
                    {showPassword
                      ? <EyeOff className="w-4 h-4" />
                      : <Eye className="w-4 h-4" />}
                  </button>
                }
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              />

              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                isLoading={isLoading}
                rightIcon={!isLoading && <ArrowRight className="w-4 h-4" />}
                className="mt-2"
              >
                {mode === 'login' ? 'Sign In' : 'Create Account'}
              </Button>
            </form>

            <p className="mt-5 text-center text-xs text-gray-600">
              Accounts are stored in your configured Supabase project.
            </p>
          </div>

          {/* Mode switch link */}
          <p className="text-center text-sm text-gray-600 mt-4">
            {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <button
              onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); clearError(); setFieldErrors({}); }}
              className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors cursor-pointer"
            >
              {mode === 'login' ? 'Register' : 'Sign in'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};
