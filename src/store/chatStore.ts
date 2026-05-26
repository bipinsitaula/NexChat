import { RealtimeChannel } from '@supabase/supabase-js';
import { create } from 'zustand';
import type { Conversation, FriendRequest, Message, User } from '../types';
import { getSupabase, supabaseConfigError } from '../lib/supabase';
import {
  mapFriendRequest,
  mapMessage,
  mapProfile,
  type FriendRequestRow,
  type MessageRow,
  type ProfileRow,
} from '../lib/supabase-mappers';

interface ChatState {
  contacts: User[];
  messages: Record<string, Message[]>;
  friendRequests: FriendRequest[];
  activeContactId: string | null;
  typingUsers: Record<string, boolean>;
  searchQuery: string;
  isLoadingMessages: boolean;
  isLoadingData: boolean;
  currentUserId: string | null;
  subscriptions: RealtimeChannel[];

  initialize: (currentUserId: string) => Promise<void>;
  cleanup: () => void;
  refresh: () => Promise<void>;
  setActiveContact: (id: string | null) => void;
  sendMessage: (receiverId: string, content: string) => Promise<void>;
  markAsSeen: (contactId: string) => Promise<void>;
  setTyping: (contactId: string, isTyping: boolean) => void;
  sendFriendRequest: (code: string) => Promise<{ success: boolean; message: string }>;
  acceptFriendRequest: (requestId: string, userOverride?: User) => Promise<void>;
  declineFriendRequest: (requestId: string) => Promise<void>;
  setSearchQuery: (q: string) => void;
  getConversations: () => Conversation[];
  getActiveMessages: () => Message[];
  setContactStatus: (contactId: string, status: User['status']) => void;
}

async function loadProfiles(ids: string[]): Promise<Record<string, User>> {
  const uniqueIds = [...new Set(ids)].filter(Boolean);
  if (uniqueIds.length === 0) return {};

  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('profiles')
    .select('id, username, unique_code, avatar_url, status, bio, created_at')
    .in('id', uniqueIds)
    .returns<ProfileRow[]>();

  if (error) throw error;

  return Object.fromEntries(data.map(row => [row.id, mapProfile(row)]));
}

async function loadContacts(currentUserId: string): Promise<User[]> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('contacts')
    .select('contact_id')
    .eq('user_id', currentUserId)
    .returns<{ contact_id: string }[]>();

  if (error) throw error;

  const profiles = await loadProfiles(data.map(row => row.contact_id));
  return data.map(row => profiles[row.contact_id]).filter(Boolean);
}

async function loadMessages(currentUserId: string): Promise<Record<string, Message[]>> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('messages')
    .select('id, sender_id, receiver_id, content, seen, message_type, created_at')
    .or(`sender_id.eq.${currentUserId},receiver_id.eq.${currentUserId}`)
    .order('created_at', { ascending: true })
    .returns<MessageRow[]>();

  if (error) throw error;

  return data.reduce<Record<string, Message[]>>((acc, row) => {
    const otherUserId = row.sender_id === currentUserId ? row.receiver_id : row.sender_id;
    acc[otherUserId] = [...(acc[otherUserId] ?? []), mapMessage(row)];
    return acc;
  }, {});
}

async function loadFriendRequests(currentUserId: string): Promise<FriendRequest[]> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('friend_requests')
    .select('id, requester_id, addressee_id, status, created_at')
    .or(`requester_id.eq.${currentUserId},addressee_id.eq.${currentUserId}`)
    .eq('status', 'pending')
    .order('created_at', { ascending: false })
    .returns<FriendRequestRow[]>();

  if (error) throw error;

  const profiles = await loadProfiles(
    data.flatMap(row => [row.requester_id, row.addressee_id])
  );

  return data
    .map(row => {
      const requester = profiles[row.requester_id];
      const addressee = profiles[row.addressee_id];
      return requester && addressee ? mapFriendRequest(row, requester, addressee) : null;
    })
    .filter((request): request is FriendRequest => request !== null);
}

async function loadChatData(currentUserId: string) {
  const [contacts, messages, friendRequests] = await Promise.all([
    loadContacts(currentUserId),
    loadMessages(currentUserId),
    loadFriendRequests(currentUserId),
  ]);

  return { contacts, messages, friendRequests };
}

function subscribeToRealtime(currentUserId: string, refresh: () => Promise<void>) {
  const supabase = getSupabase();
  const reload = () => {
    void refresh();
  };

  const messagesToMe = supabase
    .channel(`messages-to-${currentUserId}`)
    .on('postgres_changes', {
      event: '*',
      schema: 'public',
      table: 'messages',
      filter: `receiver_id=eq.${currentUserId}`,
    }, reload)
    .subscribe();

  const messagesFromMe = supabase
    .channel(`messages-from-${currentUserId}`)
    .on('postgres_changes', {
      event: '*',
      schema: 'public',
      table: 'messages',
      filter: `sender_id=eq.${currentUserId}`,
    }, reload)
    .subscribe();

  const requestsToMe = supabase
    .channel(`requests-to-${currentUserId}`)
    .on('postgres_changes', {
      event: '*',
      schema: 'public',
      table: 'friend_requests',
      filter: `addressee_id=eq.${currentUserId}`,
    }, reload)
    .subscribe();

  const contactsForMe = supabase
    .channel(`contacts-for-${currentUserId}`)
    .on('postgres_changes', {
      event: '*',
      schema: 'public',
      table: 'contacts',
      filter: `user_id=eq.${currentUserId}`,
    }, reload)
    .subscribe();

  return [messagesToMe, messagesFromMe, requestsToMe, contactsForMe];
}

export const useChatStore = create<ChatState>((set, get) => ({
  contacts: [],
  messages: {},
  friendRequests: [],
  activeContactId: null,
  typingUsers: {},
  searchQuery: '',
  isLoadingMessages: false,
  isLoadingData: false,
  currentUserId: null,
  subscriptions: [],

  initialize: async (currentUserId) => {
    if (supabaseConfigError) return;
    const existingUserId = get().currentUserId;
    if (existingUserId === currentUserId && get().subscriptions.length > 0) return;

    get().cleanup();
    set({ currentUserId, isLoadingData: true });

    const data = await loadChatData(currentUserId);
    const subscriptions = subscribeToRealtime(currentUserId, get().refresh);

    set({
      ...data,
      subscriptions,
      isLoadingData: false,
    });
  },

  cleanup: () => {
    const supabase = supabaseConfigError ? null : getSupabase();
    get().subscriptions.forEach(channel => {
      void supabase?.removeChannel(channel);
    });

    set({
      contacts: [],
      messages: {},
      friendRequests: [],
      activeContactId: null,
      typingUsers: {},
      isLoadingMessages: false,
      isLoadingData: false,
      currentUserId: null,
      subscriptions: [],
    });
  },

  refresh: async () => {
    const currentUserId = get().currentUserId;
    if (!currentUserId) return;

    const data = await loadChatData(currentUserId);
    set(data);
  },

  setActiveContact: (id) => {
    set({ activeContactId: id, isLoadingMessages: true });
    window.setTimeout(() => {
      set({ isLoadingMessages: false });
      if (id) void get().markAsSeen(id);
    }, 250);
  },

  sendMessage: async (receiverId, content) => {
    const currentUserId = get().currentUserId;
    if (!currentUserId) throw new Error('You must be signed in to send messages.');

    const supabase = getSupabase();
    const { error } = await supabase
      .from('messages')
      .insert({
        sender_id: currentUserId,
        receiver_id: receiverId,
        content,
        seen: false,
        message_type: 'text',
      });

    if (error) throw error;
    await get().refresh();
  },

  markAsSeen: async (contactId) => {
    const currentUserId = get().currentUserId;
    if (!currentUserId) return;

    const supabase = getSupabase();
    const { error } = await supabase
      .from('messages')
      .update({ seen: true })
      .eq('sender_id', contactId)
      .eq('receiver_id', currentUserId)
      .eq('seen', false);

    if (!error) await get().refresh();
  },

  setTyping: (contactId, isTyping) => {
    set({ typingUsers: { ...get().typingUsers, [contactId]: isTyping } });
  },

  sendFriendRequest: async (code) => {
    const currentUserId = get().currentUserId;
    if (!currentUserId) {
      return { success: false, message: 'You must be signed in to add contacts.' };
    }

    const cleanCode = code.trim().toUpperCase();
    const { contacts, friendRequests } = get();
    const existing = contacts.find(c => c.uniqueCode.toUpperCase() === cleanCode);
    if (existing) {
      return { success: false, message: 'This user is already in your contacts.' };
    }

    const existingReq = friendRequests.find(
      request =>
        request.from.uniqueCode.toUpperCase() === cleanCode ||
        request.to.uniqueCode.toUpperCase() === cleanCode
    );
    if (existingReq) {
      return { success: false, message: 'A request for this user already exists.' };
    }

    const supabase = getSupabase();
    const { data: found, error: findError } = await supabase
      .from('profiles')
      .select('id, username, unique_code, avatar_url, status, bio, created_at')
      .eq('unique_code', cleanCode)
      .maybeSingle<ProfileRow>();

    if (findError) throw findError;
    if (!found) {
      return { success: false, message: 'No user found with that code. Check and try again.' };
    }
    if (found.id === currentUserId) {
      return { success: false, message: 'You can\'t add yourself.' };
    }

    const { error } = await supabase
      .from('friend_requests')
      .insert({
        requester_id: currentUserId,
        addressee_id: found.id,
        status: 'pending',
      });

    if (error) {
      return { success: false, message: error.message };
    }

    await get().refresh();
    return { success: true, message: `Friend request sent to ${found.username}.` };
  },

  acceptFriendRequest: async (requestId, userOverride) => {
    const currentUserId = get().currentUserId;
    if (!currentUserId) return;

    const request = get().friendRequests.find(item => item.id === requestId);
    if (!request) return;

    const supabase = getSupabase();

    const { error: contactError } = await supabase.rpc('accept_friend_request', {
      request_id: requestId,
    });

    if (contactError) throw contactError;

    if (userOverride && !get().contacts.some(contact => contact.id === userOverride.id)) {
      set({ contacts: [...get().contacts, userOverride] });
    }

    await get().refresh();
  },

  declineFriendRequest: async (requestId) => {
    const supabase = getSupabase();
    const { error } = await supabase
      .from('friend_requests')
      .update({ status: 'declined' })
      .eq('id', requestId);

    if (error) throw error;
    await get().refresh();
  },

  setSearchQuery: (q) => set({ searchQuery: q }),

  getConversations: () => {
    const { contacts, messages, typingUsers } = get();
    return contacts.map(contact => {
      const msgs = messages[contact.id] ?? [];
      const unread = msgs.filter(m => m.senderId === contact.id && !m.seen).length;
      return {
        contact,
        lastMessage: msgs[msgs.length - 1],
        unreadCount: unread,
        isTyping: !!typingUsers[contact.id],
      };
    }).sort((a, b) => {
      const aTime = a.lastMessage?.createdAt ?? '';
      const bTime = b.lastMessage?.createdAt ?? '';
      return bTime.localeCompare(aTime);
    });
  },

  getActiveMessages: () => {
    const { activeContactId, messages } = get();
    if (!activeContactId) return [];
    return messages[activeContactId] ?? [];
  },

  setContactStatus: (contactId, status) => {
    set({
      contacts: get().contacts.map(contact =>
        contact.id === contactId ? { ...contact, status } : contact
      ),
    });
  },
}));
