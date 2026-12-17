'use client';

import { useEffect, useRef, type ReactNode, type RefObject } from 'react';
import { X } from 'lucide-react';
import { formatStatusLabel } from '@/lib/admin-format';
import { cn } from '@/lib/utils';

export function AdminPageHeader({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="mb-9 flex flex-col gap-5 border-b border-hearth-line pb-7 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-hearth-display text-3xl leading-tight text-hearth-ink md:text-4xl">{title}</h1>
        {description && <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-hearth-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function AdminCard({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('rounded-hearth border border-hearth-line bg-hearth-surface', className)}>{children}</div>;
}

export function StatusBadge({ value }: { value: string }) {
  const good = ['published', 'new', 'completed', 'approved'].includes(value);
  const warn = ['draft', 'contacted', 'in_progress', 'hidden'].includes(value);
  return (
    <span
      className={cn(
        'inline-flex rounded-full border px-2.5 py-1 text-[0.72rem] font-medium',
        good
          ? 'border-hearth-ok/30 bg-hearth-ok/10 text-hearth-ok'
          : warn
            ? 'border-hearth-warn/30 bg-hearth-warn/10 text-hearth-warn'
            : 'border-hearth-line bg-hearth-deep text-hearth-muted',
      )}
    >
      {formatStatusLabel(value)}
    </span>
  );
}

export function useDialogAccessibility<T extends HTMLElement>(open: boolean, onClose: () => void, ref: RefObject<T | null>) {
  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const getFocusable = () =>
      Array.from(
        ref.current?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      );
    getFocusable()[0]?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = getFocusable();
      if (focusable.length === 0) return;
      const first = focusable[0]!;
      const last = focusable[focusable.length - 1]!;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus();
    };
  }, [open, onClose, ref]);
}

export function Modal({
  open,
  onClose,
  title,
  children,
  wide = false,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  wide?: boolean;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  useDialogAccessibility(open, onClose, dialogRef);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto bg-black/75 p-4 md:p-8"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn(
          'h-pop my-auto w-full rounded-hearth border border-hearth-line-strong bg-hearth-surface shadow-2xl',
          wide ? 'max-w-4xl' : 'max-w-2xl',
        )}
      >
        <div className="flex items-center justify-between gap-4 border-b border-hearth-line px-6 py-4">
          <h2 className="font-hearth-display text-xl text-hearth-ink">{title}</h2>
          <button type="button" onClick={onClose} className="h-icon-btn h-9 w-9" aria-label="Close dialog">
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>
        <div className="max-h-[calc(100vh-9rem)] overflow-y-auto p-6">{children}</div>
      </div>
    </div>
  );
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  message,
  busy,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  busy?: boolean;
}) {
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <p className="text-sm leading-relaxed text-hearth-muted">{message}</p>
      <div className="mt-7 flex justify-end gap-3">
        <button type="button" onClick={onClose} className="h-btn h-btn-secondary h-btn-sm">
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={busy}
          className="inline-flex min-h-[2.5rem] items-center justify-center rounded-full border border-hearth-danger/40 bg-hearth-danger/10 px-5 py-2 text-xs font-semibold text-hearth-danger transition-colors duration-160 hover:bg-hearth-danger/20 disabled:opacity-50"
        >
          {busy ? 'Deleting…' : 'Delete permanently'}
        </button>
      </div>
    </Modal>
  );
}

export function EmptyAdmin({ title, description }: { title: string; description: string }) {
  return (
    <div className="rounded-hearth border border-dashed border-hearth-line-strong px-6 py-12 text-center">
      <p className="font-hearth-display text-lg text-hearth-ink">{title}</p>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-hearth-muted">{description}</p>
    </div>
  );
}
