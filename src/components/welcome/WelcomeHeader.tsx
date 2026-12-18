'use client';

import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';

type WelcomeHeaderProps = {
  authenticated: boolean;
  signInHref: string;
  signUpHref: string;
  onSkipIntro: () => void;
  onEnter: () => void;
};

/**
 * Minimal Welcome chrome: refined wordmark at top-left, a restrained gateway
 * indicator, and only the actions that apply to the visitor's session.
 * Authenticated visitors never see Sign in / Create account here.
 */
export function WelcomeHeader({
  authenticated,
  signInHref,
  signUpHref,
  onSkipIntro,
  onEnter,
}: WelcomeHeaderProps) {
  return (
    <header className="oe-topbar">
      <Link href="/welcome" aria-label="VEYRA STUDIO — Welcome" className="oe-brand">
        <Logo ariaLabel="VEYRA STUDIO" reveal markClassName="h-8 w-8" />
      </Link>

      <div className="oe-gateway" aria-hidden="true">
        <span className="oe-gateway-dot" />
        <span className="oe-gateway-label">The Veyra gateway</span>
        <span className="oe-gateway-index">01 / Threshold</span>
      </div>

      <div className="oe-top-actions">
        {authenticated ? (
          <button type="button" onClick={onEnter} className="oe-action oe-action-primary">
            <span>Enter</span>
            <ArrowUpRight className="oe-icon" aria-hidden="true" />
          </button>
        ) : (
          <>
            <button type="button" onClick={onSkipIntro} className="oe-action oe-action-quiet oe-skip">
              Skip intro
            </button>
            <Link href={signInHref} className="oe-action oe-action-quiet">
              Sign in
            </Link>
            <Link href={signUpHref} className="oe-action oe-action-primary">
              Create account
            </Link>
          </>
        )}
      </div>
    </header>
  );
}
