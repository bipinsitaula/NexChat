import React from 'react';
import { getAvatarColor } from '../lib/mock-data';

interface AvatarProps {
  username: string;
  userId: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  showStatus?: boolean;
  status?: 'online' | 'offline' | 'away';
  className?: string;
}

const sizeMap = {
  xs: 'w-7 h-7 text-xs',
  sm: 'w-9 h-9 text-sm',
  md: 'w-11 h-11 text-base',
  lg: 'w-14 h-14 text-lg',
  xl: 'w-20 h-20 text-2xl',
};

const statusSizeMap = {
  xs: 'w-2 h-2 border',
  sm: 'w-2.5 h-2.5 border',
  md: 'w-3 h-3 border-2',
  lg: 'w-3.5 h-3.5 border-2',
  xl: 'w-4 h-4 border-2',
};

const statusColorMap = {
  online: 'bg-green-500',
  offline: 'bg-gray-500',
  away: 'bg-amber-500',
};

export const Avatar: React.FC<AvatarProps> = ({
  username,
  userId,
  size = 'md',
  showStatus = false,
  status = 'offline',
  className = '',
}) => {
  const initials = username.slice(0, 2).toUpperCase();
  const colorClass = getAvatarColor(userId);

  return (
    <div className={`relative flex-shrink-0 ${className}`}>
      <div
        className={`${sizeMap[size]} rounded-full bg-gradient-to-br ${colorClass} flex items-center justify-center font-semibold text-white shadow-lg`}
      >
        {initials}
      </div>
      {showStatus && (
        <span
          className={`absolute bottom-0 right-0 ${statusSizeMap[size]} ${statusColorMap[status]} rounded-full border-[#111118]`}
        />
      )}
    </div>
  );
};
