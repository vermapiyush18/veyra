'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ArrowUpRight, Building2, ChevronDown, Compass, LayoutDashboard, LogOut, Menu, UserRound, X } from 'lucide-react';
import type { User } from '@supabase/supabase-js';
import { HearthLogo } from '@/components/hearth/HearthLogo';
import { publicMediaUrl } from '@/lib/media';
import { profileInitials, resolveProfileName } from '@/lib/profile';
import { getBrowserSupabase } from '@/lib/supabase/client';
import type { SiteSettings } from '@/lib/types';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { href: '/projects', label: 'Work' },
  { href: '/services', label: 'Services' },
  { href: '/about', label: 'Studio' },
  { href: '/team', label: 'Team' },
  { href: '/process', label: 'Process' },
  { href: '/blog', label: 'Blog' },
];

type ProfileState = {
  id: string;
  email: string | null;
  name: string;
  role: string | null;
};

export function SiteHeader({ settings }: { settings: SiteSettings }) {
  const pathname = usePathname();
  const router = useRouter();
  const customLogo = publicMediaUrl(settings.logo_path, 'site-assets');
  const [open, setOpen] = useState(false);
  const [profile, setProfile] = useState<ProfileState | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const mobileCloseRef = useRef<HTMLButtonElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const closeMenu = useCallback(() => {
    setOpen(false);
    requestAnimationFrame(() => toggleRef.current?.focus());
  }, []);

  useEffect(() => {
    setOpen(false);
    setProfileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusable = () =>
      Array.from(menuRef.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') ?? []);
    const frame = requestAnimationFrame(() => mobileCloseRef.current?.focus());
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeMenu();
      }
      if (event.key !== 'Tab') return;
      const items = focusable();
      if (!items.length) return;
      const first = items[0]!;
      const last = items[items.length - 1]!;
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
      cancelAnimationFrame(frame);
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, closeMenu]);

  useEffect(() => {
    const supabase = getBrowserSupabase();
    if (!supabase) return;

    let active = true;
    const applyUser = async (authUser: User | null) => {
      if (!authUser) {
        if (active) setProfile(null);
        return;
      }
      const { data } = await supabase
        .from('profiles')
        .select('full_name, role')
        .eq('id', authUser.id)
        .maybeSingle();
      if (!active) return;
      setProfile({
        id: authUser.id,
        email: authUser.email ?? null,
        name: resolveProfileName(data?.full_name, authUser.user_metadata),
        role: data?.role ?? null,
      });
    };

    void (async () => {
      const { data } = await supabase.auth.getUser();
      if (!active) return;
      await applyUser(data.user);
    })();

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      void applyUser(session?.user ?? null);
    });

    return () => {
      active = false;
      subscription.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!profileOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!profileRef.current?.contains(event.target as Node)) setProfileOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setProfileOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [profileOpen]);

  async function signOut() {
    const supabase = getBrowserSupabase();
    if (supabase) await supabase.auth.signOut();
    await fetch('/exit', { cache: 'no-store' }).catch(() => undefined);
    setProfileOpen(false);
    setOpen(false);
    setProfile(null);
    router.replace('/welcome');
    router.refresh();
  }

  const name = profile?.name ?? '';
  const avatar = profileInitials(name);
  const canAccessAdmin = profile?.role === 'admin' || profile?.role === 'editor';
  const isClient = profile?.role === 'client';

  const profileMenu = (
    <div ref={profileRef} className="relative">
      <button
        type="button"
        onClick={() => setProfileOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={profileOpen}
        aria-label="Open profile menu"
        className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-hearth-line-strong bg-transparent py-1 pl-1 pr-3 text-hearth-ink-2 transition-colors duration-180 hover:border-hearth-clay hover:bg-hearth-clay/10"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-hearth-clay/15 text-[0.72rem] font-semibold text-hearth-clay-2">
          {avatar}
        </span>
        <span className="hidden max-w-[120px] truncate text-sm xl:inline">{name}</span>
        <ChevronDown
          className={cn('h-3.5 w-3.5 transition-transform duration-180', profileOpen && 'rotate-180')}
          aria-hidden
        />
      </button>

      {profileOpen && (
        <div
          role="menu"
          aria-label="Profile menu"
          className="h-pop absolute right-0 top-[calc(100%+10px)] z-50 w-64 overflow-hidden rounded-hearth border border-hearth-line-strong bg-hearth-surface shadow-[0_24px_70px_rgba(0,0,0,0.42)]"
        >
          <div className="border-b border-hearth-line px-4 py-4">
            <p className="truncate text-sm font-medium text-hearth-ink">{name}</p>
            <p className="mt-1 truncate text-[0.8rem] text-hearth-muted-2">{profile?.email ?? 'Signed in'}</p>
          </div>
          <div className="py-1.5">
            <Link
              href="/welcome"
              role="menuitem"
              className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-hearth-muted transition-colors duration-150 hover:bg-hearth-raised hover:text-hearth-ink"
            >
              <Compass className="h-4 w-4" aria-hidden /> Explore website
            </Link>
            {canAccessAdmin && (
              <Link
                href="/admin"
                role="menuitem"
                className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-hearth-muted transition-colors duration-150 hover:bg-hearth-raised hover:text-hearth-ink"
              >
                <LayoutDashboard className="h-4 w-4" aria-hidden /> Admin dashboard
              </Link>
            )}
            <Link
              href="/profile"
              role="menuitem"
              className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-hearth-muted transition-colors duration-150 hover:bg-hearth-raised hover:text-hearth-ink"
            >
              <UserRound className="h-4 w-4" aria-hidden /> Profile
            </Link>
            {isClient && (
              <Link
                href="/client/conversations"
                role="menuitem"
                className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-hearth-muted transition-colors duration-150 hover:bg-hearth-raised hover:text-hearth-ink"
              >
                <Building2 className="h-4 w-4" aria-hidden /> Client workspace
              </Link>
            )}
            <button
              type="button"
              role="menuitem"
              onClick={() => void signOut()}
              className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm text-hearth-muted transition-colors duration-150 hover:bg-hearth-raised hover:text-hearth-ink"
            >
              <LogOut className="h-4 w-4" aria-hidden /> Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-hearth-line bg-[#050808]/82 backdrop-blur-md">
        {settings.announcement_enabled && settings.announcement_text && (
          <div className="border-b border-hearth-line bg-hearth-surface px-4 py-2 text-center text-[0.82rem] leading-snug text-hearth-muted">
            {settings.announcement_text}
          </div>
        )}
        <div className="h-shell flex h-[72px] items-center justify-between gap-4">
          <Link href="/welcome" aria-label={`${settings.studio_name} home`} className="shrink-0 text-hearth-ink transition-colors duration-200 hover:text-[var(--h-champagne-bright)]">
            <HearthLogo studioName={settings.studio_name} customLogo={customLogo} />
          </Link>

          <nav aria-label="Main navigation" className="hidden min-w-0 items-center gap-1 lg:flex">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'inline-flex min-h-[44px] items-center px-3 font-hearth-mono text-[0.67rem] font-medium uppercase tracking-[0.16em] transition-colors duration-180',
                    active ? 'text-hearth-ink' : 'text-hearth-muted hover:text-hearth-ink',
                  )}
                >
                  <span className="relative">
                    {link.label}
                    {active && <span className="absolute -bottom-2 left-0 right-0 h-px bg-[linear-gradient(90deg,var(--h-clay),rgba(214,198,163,.35))]" aria-hidden />}
                  </span>
                </Link>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2.5">
            <div className="hidden items-center gap-2 font-hearth-mono text-[0.58rem] uppercase tracking-[0.2em] text-hearth-muted-2 xl:flex" aria-hidden>
              <span className="inline-block h-[5px] w-[5px] rounded-full bg-[var(--h-clay)] shadow-[0_0_10px_rgba(32,184,154,0.8)]" />
              Studio
            </div>
            {!profile && (
              <Link href="/login" className="hidden min-h-[44px] items-center px-3 font-hearth-mono text-[0.67rem] font-medium uppercase tracking-[0.14em] text-hearth-muted transition-colors duration-180 hover:text-hearth-ink lg:inline-flex">
                Sign in
              </Link>
            )}
            {profile && <div className="hidden lg:block">{profileMenu}</div>}
            <Link href="/contact" className="hidden min-h-[42px] items-center gap-2 border border-[rgba(98,224,198,0.42)] bg-[linear-gradient(180deg,rgba(32,184,154,0.22),rgba(32,184,154,0.1))] px-4 font-hearth-mono text-[0.67rem] font-medium uppercase tracking-[0.12em] text-[#eafffa] transition-all duration-180 hover:border-[rgba(98,224,198,0.68)] hover:shadow-[0_0_24px_rgba(32,184,154,.1)] lg:inline-flex">
              Start a project
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
            <button
              type="button"
              className="inline-flex h-11 min-w-[44px] items-center gap-2 border border-hearth-line-strong bg-[rgba(241,236,226,0.02)] px-3 font-hearth-mono text-[0.64rem] font-medium uppercase tracking-[0.14em] text-hearth-ink transition-colors duration-180 hover:border-[rgba(32,184,154,0.35)] hover:bg-[rgba(32,184,154,0.08)] lg:hidden"
              ref={toggleRef}
              onClick={() => (open ? closeMenu() : setOpen(true))}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {open ? <X className="h-4 w-4" aria-hidden /> : <Menu className="h-4 w-4" aria-hidden />}
              <span>{open ? 'Close' : 'Menu'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Without JavaScript the disclosure menu cannot open. Keep the primary
          routes reachable on small screens with a plain server-rendered row. */}
      <noscript>
        <nav aria-label="Main navigation" className="border-b border-hearth-line bg-hearth-paper lg:hidden">
          <div className="h-shell flex items-center gap-5 overflow-x-auto py-3 text-[0.85rem] text-hearth-muted">
            {NAV_LINKS.map((link) => (
              <a key={link.href} href={link.href} className="shrink-0 hover:text-hearth-ink">
                {link.label}
              </a>
            ))}
            <a href="/contact" className="shrink-0 text-hearth-clay hover:text-hearth-ink">
              Contact
            </a>
            <a href="/login" className="shrink-0 hover:text-hearth-ink">
              Sign in
            </a>
          </div>
        </nav>
      </noscript>

      {open && (
        <div
          ref={menuRef}
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
          className="h-sheet fixed inset-0 z-[70] flex flex-col bg-hearth-paper lg:hidden"
        >
          <div className="h-shell flex h-[72px] shrink-0 items-center justify-between border-b border-hearth-line">
            <Link href="/welcome" onClick={closeMenu} aria-label={`${settings.studio_name} home`}>
              <HearthLogo studioName={settings.studio_name} customLogo={customLogo} />
            </Link>
            <button
              ref={mobileCloseRef}
              type="button"
              onClick={closeMenu}
              className="h-icon-btn h-11 w-11"
              aria-label="Close navigation menu"
            >
              <X className="h-5 w-5" aria-hidden />
            </button>
          </div>

          <div className="h-shell flex min-h-0 flex-1 flex-col overflow-y-auto py-6">
            <nav aria-label="Mobile navigation" className="flex flex-col">
              {NAV_LINKS.map((link) => {
                const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={closeMenu}
                    aria-current={active ? 'page' : undefined}
                    className="flex items-center justify-between border-b border-hearth-line py-4"
                  >
                    <span
                      className={cn(
                        'font-hearth-display text-[1.7rem] leading-tight transition-colors duration-180',
                        active ? 'text-hearth-clay' : 'text-hearth-ink',
                      )}
                    >
                      {link.label}
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-hearth-muted-2" aria-hidden />
                  </Link>
                );
              })}
            </nav>

            <div className="mt-8 grid gap-3">
              {!profile && (
                <Link href="/login" onClick={closeMenu} className="h-btn h-btn-secondary w-full">
                  Sign in
                </Link>
              )}
              {profile && (
                <div className="grid gap-3">
                  <p className="h-small">Signed in as {name}</p>
                  <Link href="/welcome" onClick={closeMenu} className="h-btn h-btn-secondary w-full">
                    Explore website
                  </Link>
                  {canAccessAdmin && (
                    <Link href="/admin" onClick={closeMenu} className="h-btn h-btn-secondary w-full">
                      Admin dashboard
                    </Link>
                  )}
                  <Link href="/profile" onClick={closeMenu} className="h-btn h-btn-secondary w-full">
                    Profile
                  </Link>
                  {isClient && (
                    <Link href="/client/conversations" onClick={closeMenu} className="h-btn h-btn-secondary w-full">
                      Client workspace
                    </Link>
                  )}
                  <button type="button" onClick={() => void signOut()} className="h-btn h-btn-ghost w-full">
                    Sign out
                  </button>
                </div>
              )}
              <Link href="/contact" className="h-btn h-btn-primary mt-2 w-full" onClick={closeMenu}>
                Start a project
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>

            <div className="mt-auto pt-10">
              <p className="h-small">{settings.tagline || 'Independent digital studio'}</p>
              {settings.email && (
                <a href={`mailto:${settings.email}`} className="h-link mt-2 inline-block text-sm">
                  {settings.email}
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
