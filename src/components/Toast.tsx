import React, { useEffect } from 'react';
import { CheckCircle, XCircle, AlertCircle, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastItem {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
}

interface ToastProps extends ToastItem {
  onDismiss: (id: string) => void;
}

const toastConfig = {
  success: {
    icon: CheckCircle,
    bg: 'bg-green-950/90 border-green-700/50',
    icon_color: 'text-green-400',
    title_color: 'text-green-100',
  },
  error: {
    icon: XCircle,
    bg: 'bg-red-950/90 border-red-700/50',
    icon_color: 'text-red-400',
    title_color: 'text-red-100',
  },
  warning: {
    icon: AlertCircle,
    bg: 'bg-amber-950/90 border-amber-700/50',
    icon_color: 'text-amber-400',
    title_color: 'text-amber-100',
  },
  info: {
    icon: Info,
    bg: 'bg-indigo-950/90 border-indigo-700/50',
    icon_color: 'text-indigo-400',
    title_color: 'text-indigo-100',
  },
};

export const Toast: React.FC<ToastProps> = ({ id, type, title, message, onDismiss }) => {
  const config = toastConfig[type];
  const Icon = config.icon;

  useEffect(() => {
    const t = setTimeout(() => onDismiss(id), 4000);
    return () => clearTimeout(t);
  }, [id, onDismiss]);

  return (
    <div
      className={`flex items-start gap-3 px-4 py-3 rounded-xl border backdrop-blur-md shadow-2xl min-w-72 max-w-sm animate-fade-in-up ${config.bg}`}
    >
      <Icon className={`w-5 h-5 flex-shrink-0 mt-0.5 ${config.icon_color}`} fill="currentColor" />
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-semibold ${config.title_color}`}>{title}</p>
        {message && <p className="text-xs text-gray-400 mt-0.5">{message}</p>}
      </div>
      <button
        onClick={() => onDismiss(id)}
        className="text-gray-500 hover:text-gray-300 transition-colors flex-shrink-0"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

interface ToastContainerProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3">
      {toasts.map(toast => (
        <Toast key={toast.id} {...toast} onDismiss={onDismiss} />
      ))}
    </div>
  );
};

// Hook
import { useState, useCallback } from 'react';
import { generateId } from '../lib/mock-data';

export function useToast() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const addToast = useCallback((type: ToastType, title: string, message?: string) => {
    const id = generateId();
    setToasts(prev => [...prev, { id, type, title, message }]);
  }, []);

  const dismiss = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  return { toasts, addToast, dismiss };
}
