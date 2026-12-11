import React from 'react';
import { AlertTriangle, Inbox, LoaderCircle } from 'lucide-react';
import { Button } from './Button';

interface LoadingStateProps {
  title?: string;
  compact?: boolean;
  rows?: number;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  title = 'Ma’lumotlar yuklanmoqda...',
  compact = false,
  rows = 3,
}) => (
  <div
    className={`${compact ? 'py-4' : 'py-10'} flex flex-col items-center justify-center`}
    role="status"
    aria-live="polite"
  >
    <LoaderCircle className="mb-3 h-5 w-5 animate-spin text-[var(--accent-bright)]" />
    <p className="mb-4 text-xs font-medium text-[var(--text-secondary)]">{title}</p>
    <div className="w-full max-w-xl space-y-2" aria-hidden="true">
      {Array.from({ length: rows }).map((_, index) => (
        <div
          key={index}
          className="tms-card h-10 animate-pulse rounded-xl"
          style={{ opacity: Math.max(0.35, 1 - index * 0.16) }}
        />
      ))}
    </div>
  </div>
);

interface EmptyStateProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  compact?: boolean;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  action,
  compact = false,
}) => (
  <div className={`${compact ? 'py-6' : 'py-10'} flex flex-col items-center justify-center text-center`}>
    <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--accent-soft)] text-[var(--accent-bright)]">
      <Inbox className="h-5 w-5" />
    </div>
    <p className="text-sm font-bold">{title}</p>
    {description && (
      <p className="mt-1 max-w-sm text-xs text-[var(--text-secondary)]">{description}</p>
    )}
    {action && <div className="mt-4">{action}</div>}
  </div>
);

interface ErrorStateProps {
  title?: string;
  description: string;
  retryLabel?: string;
  onRetry?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Ma’lumotni yuklab bo‘lmadi',
  description,
  retryLabel = 'Qayta urinish',
  onRetry,
}) => (
  <div className="flex flex-col items-center justify-center py-10 text-center" role="alert">
    <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-red-500/30 bg-red-500/10 text-red-400">
      <AlertTriangle className="h-5 w-5" />
    </div>
    <p className="text-sm font-bold">{title}</p>
    <p className="mt-1 max-w-md text-xs text-[var(--text-secondary)]">{description}</p>
    {onRetry && (
      <Button variant="outline" size="sm" className="mt-4" onClick={onRetry}>
        {retryLabel}
      </Button>
    )}
  </div>
);
