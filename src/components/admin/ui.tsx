'use client';

import { useEffect, useRef, type ReactNode, type RefObject } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { formatStatusLabel } from '@/lib/admin-format';
import { cn } from '@/lib/utils';

export function AdminPageHeader({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="mb-9 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-display text-3xl font-medium text-bone md:text-4xl">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-sm text-ash">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function AdminCard({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('rounded-xl border border-[color:var(--line)] bg-ink-850', className)}>{children}</div>;
}

export function StatusBadge({ value }: { value: string }) {
  const good = ['published', 'new', 'completed', 'approved'].includes(value);
  const warn = ['draft', 'contacted', 'in_progress', 'hidden'].includes(value);
  return (
    <span className={cn(
      'inline-flex rounded-full border px-2.5 py-1 text-[0.65rem] uppercase tracking-[0.1em]',
      good ? 'border-emerald-400/25 bg-emerald-400/10 text-emerald-300'
        : warn ? 'border-amber-400/25 bg-amber-400/10 text-amber-300'
          : 'border-[color:var(--line)] bg-white/[0.04] text-ash',
    )}>
      {formatStatusLabel(value)}
    </span>
  );
}

export function useDialogAccessibility<T extends HTMLElement>(open: boolean, onClose: () => void, ref: RefObject<T | null>) {
  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const getFocusable = () => Array.from(
      ref.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])') ?? [],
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
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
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

export function Modal({ open, onClose, title, children, wide = false }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  const dialogRef = useRef<HTMLDivElement>(null);
  useDialogAccessibility(open, onClose, dialogRef);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto bg-black/75 p-4 md:p-8" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.25 }}
            className={cn('my-auto w-full rounded-2xl border border-[color:var(--line)] bg-ink-850 shadow-2xl', wide ? 'max-w-4xl' : 'max-w-2xl')}
          >
            <div className="flex items-center justify-between border-b border-[color:var(--line)] px-6 py-4">
              <h2 className="font-display text-lg text-bone">{title}</h2>
              <button type="button" onClick={onClose} className="rounded-lg p-2 text-ash hover:bg-bone/[0.04] hover:text-bone" aria-label="Close dialog">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-[calc(100vh-9rem)] overflow-y-auto p-6">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function ConfirmDialog({ open, onClose, onConfirm, title, message, busy }: { open: boolean; onClose: () => void; onConfirm: () => void; title: string; message: string; busy?: boolean }) {
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <p className="text-sm leading-relaxed text-mercury-300">{message}</p>
      <div className="mt-7 flex justify-end gap-3">
        <button type="button" onClick={onClose} className="btn-secondary !py-2.5 text-xs">Cancel</button>
        <button type="button" onClick={onConfirm} disabled={busy} className="rounded-full bg-red-500/90 px-5 py-2.5 text-xs font-medium text-bone hover:bg-red-500 disabled:opacity-50">
          {busy ? 'Deleting…' : 'Delete permanently'}
        </button>
      </div>
    </Modal>
  );
}

export function EmptyAdmin({ title, description }: { title: string; description: string }) {
  return (
    <div className="rounded-xl border border-dashed border-[color:var(--line)] px-6 py-14 text-center">
      <p className="font-display text-lg text-bone">{title}</p>
      <p className="mx-auto mt-2 max-w-md text-sm text-ash">{description}</p>
    </div>
  );
}
