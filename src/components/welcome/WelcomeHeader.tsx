'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';

type WelcomeHeaderProps = {
  authenticated: boolean;
  signInHref: string;
  signUpHref: string;
  onSkipIntro: () => void;
  onEnter: () => void;
};

const NAV_LINKS = [
  { href: '/projects', label: 'Work' },
  { href: '/services', label: 'Services' },
  { href: '/about', label: 'Studio' },
  { href: '/team', label: 'Team' },
  { href: '/process', label: 'Process' },
  { href: '/insights', label: 'Insights' },
  { href: '/blog', label: 'Blog' },
  { href: '/contact', label: 'Contact' },
];

/**
 * Minimal Welcome chrome: refined wordmark, public-site navigation, and only
 * the actions that apply to the visitor's session. Authenticated visitors never
 * see Sign in / Create account here.
 */
export function WelcomeHeader({
  authenticated,
  signInHref,
  signUpHref,
  onSkipIntro,
  onEnter,
}: WelcomeHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  return (
    <>
      <header className="oe-topbar">
        <Link href="/welcome" aria-label="VEYRA STUDIO — Welcome" className="oe-brand">
          <Logo ariaLabel="VEYRA STUDIO" reveal markClassName="h-8 w-8" />
        </Link>

        <nav className="oe-nav" aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="oe-nav-link">
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="oe-top-actions">
          <button
            type="button"
            className="oe-menu-toggle"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="oe-mobile-menu"
            onClick={() => setMenuOpen((value) => !value)}
          >
            {menuOpen ? <X className="oe-icon" aria-hidden="true" /> : <Menu className="oe-icon" aria-hidden="true" />}
            <span>{menuOpen ? 'Close' : 'Menu'}</span>
          </button>

          {authenticated ? (
            <button type="button" onClick={onEnter} className="oe-action oe-action-primary oe-auth-action">
              <span>Enter</span>
              <ArrowUpRight className="oe-icon" aria-hidden="true" />
            </button>
          ) : (
            <>
              <button type="button" onClick={onSkipIntro} className="oe-action oe-action-quiet oe-skip oe-auth-action">
                Skip intro
              </button>
              <Link href={signInHref} className="oe-action oe-action-quiet oe-auth-action">
                Sign in
              </Link>
              <Link href={signUpHref} className="oe-action oe-action-primary oe-auth-action">
                Create account
              </Link>
            </>
          )}
        </div>
      </header>

      <div
        id="oe-mobile-menu"
        className={`oe-mobile-menu${menuOpen ? ' is-open' : ''}`}
        aria-hidden={!menuOpen}
      >
        <div className="oe-mobile-menu-backdrop" onClick={() => setMenuOpen(false)} />
        <aside className="oe-mobile-menu-panel" aria-label="Site navigation">
          <div className="oe-mobile-menu-head">
            <span className="oe-mobile-menu-kicker">Navigation</span>
            <button type="button" className="oe-mobile-menu-close" onClick={() => setMenuOpen(false)}>
              <X className="oe-icon" aria-hidden="true" />
              <span>Close</span>
            </button>
          </div>

          <nav className="oe-mobile-nav" aria-label="Mobile primary">
            {NAV_LINKS.map((link, index) => (
              <Link key={link.href} href={link.href} className="oe-mobile-nav-link" onClick={() => setMenuOpen(false)}>
                <span className="oe-mobile-nav-index">0{index + 1}</span>
                <span className="oe-mobile-nav-label">{link.label}</span>
                <ArrowUpRight className="oe-mobile-nav-arrow" aria-hidden="true" />
              </Link>
            ))}
          </nav>

          <div className="oe-mobile-menu-actions">
            {authenticated ? (
              <button type="button" onClick={() => { setMenuOpen(false); onEnter(); }} className="oe-action oe-action-primary oe-mobile-action">
                <span>Enter studio</span>
                <ArrowUpRight className="oe-icon" aria-hidden="true" />
              </button>
            ) : (
              <>
                <button type="button" onClick={() => { setMenuOpen(false); onSkipIntro(); }} className="oe-action oe-action-quiet oe-mobile-action">
                  Skip intro
                </button>
                <Link href={signInHref} className="oe-action oe-action-quiet oe-mobile-action" onClick={() => setMenuOpen(false)}>
                  Sign in
                </Link>
                <Link href={signUpHref} className="oe-action oe-action-primary oe-mobile-action" onClick={() => setMenuOpen(false)}>
                  Create account
                </Link>
              </>
            )}
          </div>
        </aside>
      </div>
    </>
  );
}
