import type { FriendRequest, Message, User, UserStatus } from '../types';

export interface ProfileRow {
  id: string;
  username: string;
  unique_code: string;
  avatar_url: string | null;
  status: UserStatus | null;
  bio: string | null;
  created_at: string;
}

export interface MessageRow {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  seen: boolean;
  message_type: 'text' | 'system';
  created_at: string;
}

export interface FriendRequestRow {
  id: string;
  requester_id: string;
  addressee_id: string;
  status: 'pending' | 'accepted' | 'declined';
  created_at: string;
}

export function mapProfile(row: ProfileRow): User {
  return {
    id: row.id,
    username: row.username,
    uniqueCode: row.unique_code,
    avatar: row.avatar_url ?? undefined,
    status: row.status ?? 'offline',
    createdAt: row.created_at,
    bio: row.bio ?? undefined,
  };
}

export function mapMessage(row: MessageRow): Message {
  return {
    id: row.id,
    senderId: row.sender_id,
    receiverId: row.receiver_id,
    content: row.content,
    seen: row.seen,
    createdAt: row.created_at,
    type: row.message_type,
  };
}

export function mapFriendRequest(
  row: FriendRequestRow,
  requester: User,
  addressee: User
): FriendRequest {
  return {
    id: row.id,
    from: requester,
    to: addressee,
    status: row.status,
    createdAt: row.created_at,
  };
}

export function generateUniqueCode(username: string): string {
  const prefix = username.slice(0, 4).toUpperCase().replace(/[^A-Z]/g, 'X').padEnd(4, 'X');
  const suffix = Math.floor(1000 + Math.random() * 9000).toString();

  return prefix + suffix;
}

export function usernameToAuthEmail(username: string): string {
  return `${username.trim().toLowerCase()}@nexchat.app`;
}
