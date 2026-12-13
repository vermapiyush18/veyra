import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type FieldProps = {
  label: ReactNode;
  htmlFor: string;
  children: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  className?: string;
  hintId?: string;
  errorId?: string;
};

export function Field({
  label,
  htmlFor,
  children,
  hint,
  error,
  required = false,
  className,
  hintId,
  errorId,
}: FieldProps) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="field-label">
        {label}
        {required && (
          <span className="ml-1 text-ember-400" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {hint && (
        <p id={hintId} className="mt-2 text-xs leading-relaxed text-mercury-500">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="mt-2 text-xs text-rose-300">
          {error}
        </p>
      )}
    </div>
  );
}

export function FieldRow({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('grid gap-6 sm:grid-cols-2', className)}>{children}</div>;
}
