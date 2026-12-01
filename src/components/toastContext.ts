import { createContext, useContext } from 'react';

export type ToastKind = 'success' | 'error' | 'info' | 'warning' | 'loading';

export interface ToastMessage {
  id: number;
  message: string;
  kind: ToastKind;
  duration: number;
}

interface ToastContextValue {
  notify: (message: string, kind?: ToastKind, duration?: number) => number;
  update: (id: number, message: string, kind: ToastKind, duration?: number) => void;
  dismiss: (id: number) => void;
}

export const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}
