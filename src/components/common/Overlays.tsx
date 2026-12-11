import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface OverlayProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  footer?: React.ReactNode;
}

const modalSizes = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-2xl',
};

function useEscapeClose(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);
}

export const Modal: React.FC<OverlayProps> = ({
  open,
  title,
  onClose,
  children,
  size = 'md',
  footer,
}) => {
  useEscapeClose(open, onClose);
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-2 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className={`tms-card-strong max-h-[92dvh] w-full overflow-y-auto rounded-2xl border border-[var(--border-subtle)] p-4 sm:max-h-[90vh] sm:p-6 ${modalSizes[size]}`}>
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-display text-lg font-bold">{title}</h3>
          <button type="button" onClick={onClose} aria-label="Yopish" className="rounded-lg p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="mt-4">{children}</div>
        {footer && <div className="mt-5 flex justify-end gap-2">{footer}</div>}
      </div>
    </div>
  );
};

interface DrawerProps extends Omit<OverlayProps, 'size' | 'footer'> {
  width?: string;
}

export const Drawer: React.FC<DrawerProps> = ({
  open,
  title,
  onClose,
  children,
  width = 'max-w-lg',
}) => {
  useEscapeClose(open, onClose);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={title}>
      <div className={`tms-card-strong h-full w-full max-w-full overflow-y-auto border-l border-[var(--border-subtle)] p-4 sm:p-6 ${width}`}>
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-display text-lg font-bold">{title}</h3>
          <button type="button" onClick={onClose} aria-label="Yopish" className="rounded-lg p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
};

interface ConfirmationDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmationDialog: React.FC<ConfirmationDialogProps> = ({
  open,
  title,
  message,
  confirmLabel = 'O‘chirish',
  cancelLabel = 'Bekor qilish',
  onConfirm,
  onCancel,
}) => (
  <Modal
    open={open}
    title={title}
    onClose={onCancel}
    size="sm"
    footer={
      <>
        <button type="button" onClick={onCancel} className="rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-xs font-bold">
          {cancelLabel}
        </button>
        <button type="button" onClick={onConfirm} className="rounded-xl bg-red-500 px-4 py-2 text-xs font-bold text-white">
          {confirmLabel}
        </button>
      </>
    }
  >
    <p className="text-sm text-[var(--text-secondary)]">{message}</p>
  </Modal>
);
