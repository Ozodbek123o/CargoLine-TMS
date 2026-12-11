import React from 'react';

export type StatusTone =
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'neutral';

interface StatusBadgeProps {
  children: React.ReactNode;
  tone?: StatusTone;
  dot?: boolean;
  className?: string;
}

const toneClasses: Record<StatusTone, string> = {
  success: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/20',
  warning: 'bg-amber-500/20 text-amber-400 border border-amber-500/20',
  danger: 'bg-red-500/20 text-red-400 border border-red-500/20',
  info: 'bg-sky-500/20 text-sky-400 border border-sky-500/20',
  neutral: 'bg-slate-500/20 text-slate-400 border border-slate-500/20',
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  children,
  tone = 'neutral',
  dot = false,
  className = '',
}) => (
  <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase ${toneClasses[tone]} ${className}`}>
    {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
    {children}
  </span>
);
