import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

export type ToastVariant = 'info' | 'success' | 'error';
export type Toast = { id: string; message: string; variant: ToastVariant };

type ToastContextValue = {
  addToast: (message: string, variant?: ToastVariant) => void;
};

const ToastCtx = createContext<ToastContextValue | null>(null);

export function useToast() {
  const ctx = useContext(ToastCtx);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((message: string, variant: ToastVariant = 'info') => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t, { id, message, variant }]);
    setTimeout(() => {
      setToasts((t) => t.filter((x) => x.id !== id));
    }, 3000);
  }, []);

  const value = useMemo(() => ({ addToast }), [addToast]);

  return (
    <ToastCtx.Provider value={value}>
      {children}
      <div aria-live="polite" style={{ position: 'fixed', right: 16, bottom: 16, display: 'flex', flexDirection: 'column', gap: 8, zIndex: 1000 }}>
        {toasts.map((t) => (
          <div key={t.id} role="status" style={{
            padding: '8px 12px',
            borderRadius: 6,
            color: '#fff',
            background: t.variant === 'success' ? '#16a34a' : t.variant === 'error' ? '#ef4444' : '#2563eb',
            boxShadow: '0 2px 6px rgba(0,0,0,0.2)'
          }}>{t.message}</div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}
