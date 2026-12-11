import React from 'react';

const controlClassName =
  'w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none transition-colors focus:border-[var(--accent-bright)] focus:ring-2 focus:ring-[var(--accent-soft)]';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className = '', id, ...props }, ref) => (
    <label className="block text-xs font-semibold text-[var(--text-secondary)]" htmlFor={id}>
      {label}
      <input ref={ref} id={id} className={`${controlClassName} mt-1 ${className}`} {...props} />
      {error && <span className="mt-1 block text-[10px] font-medium text-red-400">{error}</span>}
    </label>
  )
);
Input.displayName = 'Input';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, className = '', id, children, ...props }, ref) => (
    <label className="block text-xs font-semibold text-[var(--text-secondary)]" htmlFor={id}>
      {label}
      <select ref={ref} id={id} className={`${controlClassName} mt-1 ${className}`} {...props}>
        {children}
      </select>
      {error && <span className="mt-1 block text-[10px] font-medium text-red-400">{error}</span>}
    </label>
  )
);
Select.displayName = 'Select';
