import { create } from 'zustand';
import type { User } from '../types';
import { getSupabase, supabaseConfigError } from '../lib/supabase';
import {
  generateUniqueCode,
  mapProfile,
  type ProfileRow,
  usernameToAuthEmail,
} from '../lib/supabase-mappers';

interface AuthState {
  currentUser: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitialized: boolean;
  error: string | null;

  initialize: () => Promise<void>;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, password: string) => Promise<User>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<User>) => Promise<void>;
  clearError: () => void;
}

async function getProfile(userId: string): Promise<User> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('profiles')
    .select('id, username, unique_code, avatar_url, status, bio, created_at')
    .eq('id', userId)
    .single<ProfileRow>();

  if (error) throw error;

  return mapProfile(data);
}

async function setOnlineStatus(userId: string, status: User['status']) {
  const supabase = getSupabase();

  await supabase
    .from('profiles')
    .update({ status })
    .eq('id', userId);
}

export const useAuthStore = create<AuthState>((set, get) => ({
  currentUser: null,
  isAuthenticated: false,
  isLoading: true,
  isInitialized: false,
  error: null,

  initialize: async () => {
    if (supabaseConfigError) {
      set({
        currentUser: null,
        isAuthenticated: false,
        isLoading: false,
        isInitialized: true,
        error: supabaseConfigError,
      });
      return;
    }

    set({ isLoading: true, error: null });

    try {
      const supabase = getSupabase();
      const { data, error } = await supabase.auth.getSession();

      if (error) throw error;

      const userId = data.session?.user.id;
      if (!userId) {
        set({
          currentUser: null,
          isAuthenticated: false,
          isLoading: false,
          isInitialized: true,
        });
        return;
      }

      await setOnlineStatus(userId, 'online');
      const profile = await getProfile(userId);

      set({
        currentUser: profile,
        isAuthenticated: true,
        isLoading: false,
        isInitialized: true,
      });
    } catch (error) {
      set({
        currentUser: null,
        isAuthenticated: false,
        isLoading: false,
        isInitialized: true,
        error: error instanceof Error ? error.message : 'Unable to initialize Supabase session.',
      });
    }
  },

  login: async (username, password) => {
    set({ isLoading: true, error: null });

    try {
      const supabase = getSupabase();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: usernameToAuthEmail(username),
        password,
      });

      if (error) throw error;
      if (!data.user) throw new Error('No user was returned from Supabase.');

      await setOnlineStatus(data.user.id, 'online');
      const profile = await getProfile(data.user.id);

      set({
        currentUser: profile,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to sign in.';
      set({ isLoading: false, error: message });
      throw error;
    }
  },

  register: async (username, password) => {
    set({ isLoading: true, error: null });

    const cleanUsername = username.trim().toLowerCase();
    if (cleanUsername.length < 3) {
      const error = new Error('Username must be at least 3 characters.');
      set({ isLoading: false, error: error.message });
      throw error;
    }

    if (password.length < 6) {
      const error = new Error('Password must be at least 6 characters.');
      set({ isLoading: false, error: error.message });
      throw error;
    }

    try {
      const supabase = getSupabase();
      const { data, error } = await supabase.auth.signUp({
        email: usernameToAuthEmail(cleanUsername),
        password,
        options: {
          data: {
            username: cleanUsername,
            unique_code: generateUniqueCode(cleanUsername),
          },
        },
      });

      if (error) throw error;
      if (!data.user) throw new Error('No user was returned from Supabase.');
      if (!data.session) {
        throw new Error('Account created. Confirm the user in Supabase Auth, then sign in.');
      }

      await setOnlineStatus(data.user.id, 'online');
      const profile = await getProfile(data.user.id);

      set({
        currentUser: profile,
        isAuthenticated: true,
        isLoading: false,
      });

      return profile;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to create account.';
      set({ isLoading: false, error: message });
      throw error;
    }
  },

  logout: async () => {
    const userId = get().currentUser?.id;

    try {
      if (userId) {
        await setOnlineStatus(userId, 'offline');
      }

      const supabase = getSupabase();
      await supabase.auth.signOut();
    } finally {
      set({ currentUser: null, isAuthenticated: false, error: null, isLoading: false });
    }
  },

  updateProfile: async (updates) => {
    const current = get().currentUser;
    if (!current) return;

    const payload: Record<string, string | null> = {};
    if (updates.username !== undefined) payload.username = updates.username;
    if (updates.uniqueCode !== undefined) payload.unique_code = updates.uniqueCode;
    if (updates.avatar !== undefined) payload.avatar_url = updates.avatar ?? null;
    if (updates.bio !== undefined) payload.bio = updates.bio ?? null;
    if (updates.status !== undefined) payload.status = updates.status;

    try {
      const supabase = getSupabase();
      const { data, error } = await supabase
        .from('profiles')
        .update(payload)
        .eq('id', current.id)
        .select('id, username, unique_code, avatar_url, status, bio, created_at')
        .single<ProfileRow>();

      if (error) throw error;

      set({ currentUser: mapProfile(data), error: null });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Unable to update profile.' });
      throw error;
    }
  },

  clearError: () => set({ error: null }),
}));
