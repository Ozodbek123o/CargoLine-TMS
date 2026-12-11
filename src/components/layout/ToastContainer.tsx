import React from 'react';
import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { useTMS } from '../../context/TMSContext';

export const ToastContainer: React.FC = () => {
  const { toasts } = useTMS();

  if (toasts.length === 0) return null;

  return (
    <div
      className="no-print fixed bottom-3 left-3 right-3 z-[100] flex flex-col gap-2.5 sm:bottom-5 sm:left-auto sm:right-5 sm:w-[380px]"
      role="region"
      aria-label="Bildirishnomalar"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="tms-card-strong animate-page-enter flex items-center gap-3 rounded-xl border border-[var(--border-glow)] px-4 py-3 text-sm font-medium shadow-2xl"
        >
          {toast.tone === 'success' && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />}
          {toast.tone === 'info' && <Info className="h-4 w-4 shrink-0 text-sky-400" />}
          {toast.tone === 'warning' && <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />}
          <span>{toast.text}</span>
        </div>
      ))}
    </div>
  );
};
