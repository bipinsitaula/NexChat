export type UserStatus = 'online' | 'offline' | 'away';

export interface User {
  id: string;
  username: string;
  uniqueCode: string;
  avatar?: string;
  status: UserStatus;
  createdAt: string;
  bio?: string;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  seen: boolean;
  createdAt: string;
  type: 'text' | 'system';
}

export interface FriendRequest {
  id: string;
  from: User;
  to: User;
  status: 'pending' | 'accepted' | 'declined';
  createdAt: string;
}

export interface Conversation {
  contact: User;
  lastMessage?: Message;
  unreadCount: number;
  isTyping: boolean;
}

export type View = 'auth' | 'chat' | 'contacts' | 'profile';
export type AuthMode = 'login' | 'register';
