'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowUpRight, LockKeyhole } from 'lucide-react';

type WelcomeLockProps = {
  signInHref: string;
  signUpHref: string;
  /** Closes the gate and returns the visitor to the beginning of Welcome. */
  onReturn: () => void;
};

/**
 * The authentication gate. Unauthenticated visitors can watch the sequence and
 * approach the threshold, but the website never opens ahead of the gate. The
 * dialog traps focus, closes on Escape and exposes only real sign-in and
 * account-creation destinations.
 */
export function WelcomeLock({ signInHref, signUpHref, onReturn }: WelcomeLockProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const returnRef = useRef(onReturn);

  useEffect(() => {
    returnRef.current = onReturn;
  }, [onReturn]);

  useEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const panel = panelRef.current;
    panel?.querySelector<HTMLElement>('[data-autofocus]')?.focus({ preventScroll: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        returnRef.current();
        return;
      }
      if (event.key !== 'Tab' || !panel) return;
      const focusable = Array.from(
        panel.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'),
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && (document.activeElement === first || !panel.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      if (previous?.isConnected) previous.focus({ preventScroll: true });
    };
  }, []);

  return (
    <div className="oe-lock">
      <div
        ref={panelRef}
        className="oe-lock-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="oe-lock-title"
        aria-describedby="oe-lock-description"
      >
        <div className="oe-lock-eyebrow">
          <span className="oe-lock-status">
            <i aria-hidden="true" />
            Private gateway
          </span>
          <span>02 / Authentication</span>
        </div>

        <div className="oe-lock-heading">
          <span className="oe-lock-icon" aria-hidden="true">
            <LockKeyhole className="h-4 w-4" />
          </span>
          <h2 id="oe-lock-title" className="oe-lock-title">
            Authentication <em>required.</em>
          </h2>
        </div>

        <p id="oe-lock-description" className="oe-lock-copy">
          The Origin Engine opens onto the VEYRA STUDIO website. Sign in to your account or create one to
          continue through the threshold.
        </p>

        <div className="oe-lock-actions">
          <Link href={signInHref} data-autofocus className="oe-lock-primary">
            Sign in
            <ArrowUpRight className="oe-icon" aria-hidden="true" />
          </Link>
          <Link href={signUpHref} className="oe-lock-secondary">
            Create account
          </Link>
        </div>

        <button type="button" onClick={onReturn} className="oe-lock-return">
          <ArrowLeft className="oe-icon" aria-hidden="true" />
          Return to Welcome
        </button>

        <p className="oe-lock-foot">Access is verified through VEYRA STUDIO account authentication.</p>
      </div>
    </div>
  );
}
