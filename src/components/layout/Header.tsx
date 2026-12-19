'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Building2, ChevronDown, Compass, LayoutDashboard, LogOut, Menu, UserRound, X } from 'lucide-react';
import type { User } from '@supabase/supabase-js';
import { Logo } from '@/components/brand/Logo';
import { publicMediaUrl } from '@/lib/media';
import { profileInitials, resolveProfileName } from '@/lib/profile';
import { getBrowserSupabase } from '@/lib/supabase/client';
import { cn } from '@/lib/utils';
import type { SiteSettings } from '@/lib/types';

const NAV_LINKS = [
  { href: '/projects', label: 'Work' },
  { href: '/services', label: 'Services' },
  { href: '/about', label: 'Studio' },
  { href: '/team', label: 'Team' },
  { href: '/process', label: 'Process' },
  { href: '/blog', label: 'Blog' },
];

const EASE = [0.16, 1, 0.3, 1] as const;

type ProfileState = {
  id: string;
  email: string | null;
  name: string;
  role: string | null;
};

export function Header({ settings }: { settings: SiteSettings }) {
  const pathname = usePathname();
  const router = useRouter();
  const customLogo = publicMediaUrl(settings.logo_path, 'site-assets');
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [profile, setProfile] = useState<ProfileState | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const reduced = useReducedMotion();
  const menuRef = useRef<HTMLDivElement>(null);
  const mobileCloseRef = useRef<HTMLButtonElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const closeMenu = useCallback(() => {
    setOpen(false);
    requestAnimationFrame(() => toggleRef.current?.focus());
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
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
  const solid = scrolled || open;

  const brand = customLogo ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={customLogo}
      alt={settings.studio_name}
      className="h-9 max-w-[170px] object-contain object-left transition-opacity duration-180 ease-instrument group-hover:opacity-80"
    />
  ) : (
    <Logo
      className="transition-opacity duration-180 ease-instrument group-hover:opacity-80"
      ariaLabel={`${settings.studio_name} home`}
      reveal
    />
  );

  const profileMenu = (
    <div ref={profileRef} className="relative">
      <button
        type="button"
        onClick={() => setProfileOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={profileOpen}
        aria-label="Open profile menu"
        className="flex items-center gap-2.5 border border-[color:var(--line-strong)] bg-transparent py-1 pl-1 pr-2.5 text-ash transition-colors duration-180 ease-instrument hover:border-ember-400/50 hover:text-bone"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ember-400/15 font-mono text-[0.62rem] font-medium tracking-wide text-ember-200">
          {avatar}
        </span>
        <span className="hidden max-w-[120px] truncate text-xs xl:inline">{name}</span>
        <ChevronDown
          className={cn('h-3.5 w-3.5 transition-transform duration-180 ease-instrument', profileOpen && 'rotate-180')}
          aria-hidden
        />
      </button>

      <AnimatePresence>
        {profileOpen && (
          <motion.div
            role="menu"
            aria-label="Profile menu"
            initial={{ opacity: 0, y: reduced ? 0 : -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduced ? 0 : -4 }}
            transition={{ duration: reduced ? 0 : 0.18, ease: EASE }}
            className="absolute right-0 top-[calc(100%+10px)] z-50 w-64 overflow-hidden rounded-[2px] border border-[color:var(--line-strong)] bg-void shadow-[0_24px_80px_rgba(0,0,0,0.6)]"
          >
            <div className="border-b border-[color:var(--line)] px-4 py-4">
              <p className="truncate text-sm text-bone">{name}</p>
              <p className="mt-1 truncate font-mono text-[0.62rem] uppercase tracking-[0.1em] text-mercury-500">
                {profile?.email ?? 'Signed in'}
              </p>
            </div>
            <div className="py-1">
              <Link
                href="/welcome"
                role="menuitem"
                className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-ash transition-colors duration-180 hover:bg-bone/[0.04] hover:text-bone"
              >
                <Compass className="h-4 w-4" aria-hidden /> Home
              </Link>
              {canAccessAdmin && (
                <Link
                  href="/admin"
                  role="menuitem"
                  className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-ash transition-colors duration-180 hover:bg-bone/[0.04] hover:text-bone"
                >
                  <LayoutDashboard className="h-4 w-4" aria-hidden /> Admin dashboard
                </Link>
              )}
              <Link
                href="/profile"
                role="menuitem"
                className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-ash transition-colors duration-180 hover:bg-bone/[0.04] hover:text-bone"
              >
                <UserRound className="h-4 w-4" aria-hidden /> Profile
              </Link>
              {isClient && (
                <Link
                  href="/client/conversations"
                  role="menuitem"
                  className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-ash transition-colors duration-180 hover:bg-bone/[0.04] hover:text-bone"
                >
                  <Building2 className="h-4 w-4" aria-hidden /> Client workspace
                </Link>
              )}
              <button
                type="button"
                role="menuitem"
                onClick={() => void signOut()}
                className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm text-ash transition-colors duration-180 hover:bg-bone/[0.04] hover:text-bone"
              >
                <LogOut className="h-4 w-4" aria-hidden /> Sign out
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  return (
    <>
      <header
        className={cn(
          'sticky top-0 z-50 w-full border-b transition-[background-color,border-color] duration-180 ease-instrument',
          solid
            ? 'border-[color:var(--line)] bg-void/[0.96]'
            : 'border-transparent bg-[linear-gradient(180deg,rgba(5,6,7,0.72),transparent)]',
        )}
      >
        {settings.announcement_enabled && settings.announcement_text && (
          <div className="border-b border-[color:var(--line)] px-gutter py-2 text-center font-mono text-[0.6rem] uppercase tracking-[0.18em] text-ash">
            {settings.announcement_text}
          </div>
        )}
        <div className="shell flex h-[76px] items-center justify-between gap-6">
          <Link href="/welcome" aria-label={`${settings.studio_name} home`} className="group shrink-0">
            {brand}
          </Link>

          <nav aria-label="Main navigation" className="hidden items-center gap-7 lg:flex" aria-describedby={undefined}>
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'group relative py-2 text-[0.78rem] font-medium tracking-[0.01em] transition-colors duration-180 ease-instrument hover:text-bone',
                    active ? 'text-bone' : 'text-ash',
                  )}
                >
                  {link.label}
                  <span
                    className={cn(
                      'absolute inset-x-0 -bottom-0.5 h-px origin-left bg-ember-400 transition-transform duration-180 ease-instrument',
                      active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-50',
                    )}
                    aria-hidden
                  />
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            {!profile && (
              <Link
                href="/login"
                className="link-editorial hidden text-xs font-medium text-ash transition-colors duration-180 hover:text-bone xl:inline-flex"
              >
                Sign in
              </Link>
            )}
            {profile && profileMenu}
            <Link
              href="/contact"
              className="btn-primary hidden !min-h-0 !px-5 !py-2.5 text-[0.72rem] sm:inline-flex"
            >
              Start a project <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
            <button
              type="button"
              className="inline-flex h-11 w-11 items-center justify-center border border-[color:var(--line-strong)] text-bone transition-colors duration-180 ease-instrument hover:border-ember-400/60 lg:hidden"
              ref={toggleRef}
              onClick={() => (open ? closeMenu() : setOpen(true))}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Without JavaScript the disclosure menu cannot open. Keep the primary
          routes reachable on small screens with a plain server-rendered row. */}
      <noscript>
        <nav aria-label="Main navigation" className="border-b border-[color:var(--line)] bg-void lg:hidden">
          <div className="shell flex items-center gap-6 overflow-x-auto py-3 font-mono text-[0.65rem] uppercase tracking-[0.16em] text-ash">
            {NAV_LINKS.map((link) => (
              <a key={link.href} href={link.href} className="shrink-0 hover:text-bone">
                {link.label}
              </a>
            ))}
            <a href="/contact" className="shrink-0 text-ember-300 hover:text-bone">Contact</a>
            <a href="/login" className="shrink-0 hover:text-bone">Sign in</a>
          </div>
        </nav>
      </noscript>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={menuRef}
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.22, ease: EASE }}
            className="fixed inset-0 z-[60] flex flex-col bg-void lg:hidden"
          >
            <div className="shell flex h-[76px] shrink-0 items-center justify-between border-b border-[color:var(--line)]">
              <Link href="/welcome" onClick={closeMenu} aria-label={`${settings.studio_name} home`}>
                {customLogo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={customLogo} alt={settings.studio_name} className="h-9 max-w-[170px] object-contain object-left" />
                ) : (
                  <Logo ariaLabel={`${settings.studio_name} home`} />
                )}
              </Link>
              <button
                ref={mobileCloseRef}
                type="button"
                onClick={closeMenu}
                className="inline-flex h-11 w-11 items-center justify-center border border-[color:var(--line-strong)] text-bone"
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>

            <div className="shell flex min-h-0 flex-1 flex-col overflow-y-auto py-8">
              <nav aria-label="Mobile navigation" className="flex flex-col">
                {NAV_LINKS.map((link, index) => {
                  const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      aria-current={active ? 'page' : undefined}
                      className="group flex items-baseline justify-between border-b border-[color:var(--line)] py-4"
                    >
                      <span className="flex items-baseline gap-4">
                        <span className="font-mono text-[0.6rem] tracking-[0.16em] text-mercury-500">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <span
                          className={cn(
                            'font-display text-3xl font-medium tracking-[-0.03em] transition-colors duration-180 ease-instrument group-hover:text-ember-200',
                            active ? 'text-ember-200' : 'text-bone',
                          )}
                        >
                          {link.label}
                        </span>
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-mercury-500 transition-colors group-hover:text-ember-300" aria-hidden />
                    </Link>
                  );
                })}
              </nav>

              <div className="mt-8 grid gap-3">
                {!profile && (
                  <Link href="/login" className="btn-secondary w-full">
                    Sign in
                  </Link>
                )}
                {profile && (
                  <div className="grid gap-3">
                    <p className="font-mono text-[0.62rem] uppercase tracking-[0.14em] text-mercury-500">Signed in as {name}</p>
                    <Link href="/welcome" className="btn-secondary w-full">Home</Link>
                    {canAccessAdmin && <Link href="/admin" className="btn-secondary w-full">Admin dashboard</Link>}
                    <Link href="/profile" className="btn-secondary w-full">Profile</Link>
                    {isClient && <Link href="/client/conversations" className="btn-secondary w-full">Client workspace</Link>}
                    <button type="button" onClick={() => void signOut()} className="btn-ghost w-full">
                      Sign out
                    </button>
                  </div>
                )}
                <Link href="/contact" className="btn-primary mt-2 w-full" onClick={closeMenu}>
                  Start a project <ArrowUpRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>

              <div className="mt-auto pt-10">
                <p className="font-mono text-[0.58rem] uppercase tracking-[0.2em] text-mercury-500">
                  {settings.tagline || 'Independent digital studio'}
                </p>
                {settings.email && (
                  <a
                    href={`mailto:${settings.email}`}
                    className="link-editorial mt-2 inline-block text-sm text-ash"
                  >
                    {settings.email}
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
