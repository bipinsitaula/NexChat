import type { User, Message, FriendRequest } from '../types';

export const MOCK_USERS: User[] = [
  {
    id: 'u1',
    username: 'alexchen',
    uniqueCode: 'ALEX2847',
    status: 'online',
    createdAt: '2024-01-15T10:00:00Z',
    bio: 'Software Engineer. Coffee addict. ☕',
  },
  {
    id: 'u2',
    username: 'priya_dev',
    uniqueCode: 'PRIY9032',
    status: 'online',
    createdAt: '2024-02-10T08:00:00Z',
    bio: 'Full-stack developer. Love React & Node.js!',
  },
  {
    id: 'u3',
    username: 'marcus_w',
    uniqueCode: 'MARC5519',
    status: 'away',
    createdAt: '2024-01-20T12:00:00Z',
    bio: 'Blockchain dev. Crypto enthusiast.',
  },
  {
    id: 'u4',
    username: 'sarah_ui',
    uniqueCode: 'SARA1748',
    status: 'offline',
    createdAt: '2024-03-05T14:00:00Z',
    bio: 'UI/UX Designer. Figma pro.',
  },
  {
    id: 'u5',
    username: 'raj_ops',
    uniqueCode: 'RAJO6631',
    status: 'online',
    createdAt: '2024-03-12T09:00:00Z',
    bio: 'DevOps. Kubernetes wizard.',
  },
  {
    id: 'u6',
    username: 'nina_ml',
    uniqueCode: 'NINA3827',
    status: 'offline',
    createdAt: '2024-02-28T16:00:00Z',
    bio: 'ML Engineer. Python forever.',
  },
];

const now = Date.now();
const mins = (n: number) => new Date(now - n * 60 * 1000).toISOString();

export const MOCK_MESSAGES: Record<string, Message[]> = {
  u1: [
    { id: 'm1', senderId: 'u1', receiverId: 'current', content: 'Hey! How are you doing? 👋', seen: true, createdAt: mins(120), type: 'text' },
    { id: 'm2', senderId: 'current', receiverId: 'u1', content: 'Hey Alex! I\'m good, thanks for asking. What about you?', seen: true, createdAt: mins(118), type: 'text' },
    { id: 'm3', senderId: 'u1', receiverId: 'current', content: 'Doing great! Just finished the new NexChat project. It looks amazing!', seen: true, createdAt: mins(115), type: 'text' },
    { id: 'm4', senderId: 'current', receiverId: 'u1', content: 'That\'s awesome! Love the dark theme they went with.', seen: true, createdAt: mins(112), type: 'text' },
    { id: 'm5', senderId: 'u1', receiverId: 'current', content: 'Right? The animations are super smooth too. Did you try the typing indicator?', seen: true, createdAt: mins(10), type: 'text' },
    { id: 'm6', senderId: 'current', receiverId: 'u1', content: 'Yeah I did! Pretty cool feature. Works perfectly in real-time 🔥', seen: true, createdAt: mins(8), type: 'text' },
    { id: 'm7', senderId: 'u1', receiverId: 'current', content: 'We should push this to production soon. Are you free to review the PR?', seen: false, createdAt: mins(2), type: 'text' },
  ],
  u2: [
    { id: 'n1', senderId: 'current', receiverId: 'u2', content: 'Hi Priya! Wanted to check in on the API design.', seen: true, createdAt: mins(200), type: 'text' },
    { id: 'n2', senderId: 'u2', receiverId: 'current', content: 'Hey! Sure, I was just about to ping you. I think we should use REST for auth and WebSockets for chat.', seen: true, createdAt: mins(195), type: 'text' },
    { id: 'n3', senderId: 'current', receiverId: 'u2', content: 'That makes total sense. JWT for auth tokens?', seen: true, createdAt: mins(190), type: 'text' },
    { id: 'n4', senderId: 'u2', receiverId: 'current', content: 'Exactly. And we\'ll store refresh tokens in httpOnly cookies for security.', seen: true, createdAt: mins(185), type: 'text' },
    { id: 'n5', senderId: 'u2', receiverId: 'current', content: 'Let me know when you\'re ready to review the schema!', seen: true, createdAt: mins(30), type: 'text' },
  ],
  u3: [
    { id: 'o1', senderId: 'u3', receiverId: 'current', content: 'Bro, did you see the market today? 🚀', seen: true, createdAt: mins(300), type: 'text' },
    { id: 'o2', senderId: 'current', receiverId: 'u3', content: 'Ha, yeah! Crazy moves. Are you buying more?', seen: true, createdAt: mins(295), type: 'text' },
    { id: 'o3', senderId: 'u3', receiverId: 'current', content: 'Already did. DCA all the way 📈', seen: true, createdAt: mins(290), type: 'text' },
  ],
  u5: [
    { id: 'p1', senderId: 'u5', receiverId: 'current', content: 'Quick update — the k8s cluster is back up.', seen: true, createdAt: mins(60), type: 'text' },
    { id: 'p2', senderId: 'current', receiverId: 'u5', content: 'Finally! What was the issue?', seen: true, createdAt: mins(55), type: 'text' },
    { id: 'p3', senderId: 'u5', receiverId: 'current', content: 'Resource limits were too tight on the pods. Adjusted and redeployed.', seen: true, createdAt: mins(50), type: 'text' },
    { id: 'p4', senderId: 'current', receiverId: 'u5', content: 'Perfect. Thanks for fixing it so quickly!', seen: true, createdAt: mins(45), type: 'text' },
    { id: 'p5', senderId: 'u5', receiverId: 'current', content: 'Anytime. That\'s what I\'m here for 😎', seen: true, createdAt: mins(44), type: 'text' },
  ],
};

export const MOCK_FRIEND_REQUESTS: FriendRequest[] = [
  {
    id: 'fr1',
    from: MOCK_USERS[3], // sarah_ui
    to: { id: 'current', username: '', uniqueCode: '', status: 'online', createdAt: '' },
    status: 'pending',
    createdAt: mins(1440),
  },
  {
    id: 'fr2',
    from: MOCK_USERS[5], // nina_ml
    to: { id: 'current', username: '', uniqueCode: '', status: 'online', createdAt: '' },
    status: 'pending',
    createdAt: mins(720),
  },
];

export function generateUniqueCode(username: string): string {
  const prefix = username.slice(0, 4).toUpperCase().replace(/[^A-Z]/g, 'X').padEnd(4, 'X');
  const suffix = Math.floor(1000 + Math.random() * 9000).toString();
  return prefix + suffix;
}

export function generateId(): string {
  return Math.random().toString(36).slice(2, 10);
}

export const AVATAR_COLORS = [
  'from-indigo-500 to-purple-600',
  'from-pink-500 to-rose-600',
  'from-emerald-500 to-teal-600',
  'from-amber-500 to-orange-600',
  'from-cyan-500 to-blue-600',
  'from-violet-500 to-fuchsia-600',
];

export function getAvatarColor(userId: string): string {
  const index = userId.charCodeAt(userId.length - 1) % AVATAR_COLORS.length;
  return AVATAR_COLORS[index];
}
