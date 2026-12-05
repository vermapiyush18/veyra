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
  const [authReady, setAuthReady] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const reduced = useReducedMotion();
  const menuRef = useRef<HTMLDivElement>(null);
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
    const focusable = () => Array.from(menuRef.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') ?? []);
    const frame = requestAnimationFrame(() => focusable()[0]?.focus());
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
    if (!supabase) {
      setAuthReady(true);
      return;
    }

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
      if (active) setAuthReady(true);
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
        className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] py-1 pl-1 pr-2.5 text-chrome-200 transition-colors hover:border-electric-400/40 hover:text-white"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-electric-300/90 via-chrome-200 to-violet-300 text-[0.68rem] font-semibold text-ink-950">
          {avatar}
        </span>
        <span className="hidden max-w-[120px] truncate text-xs xl:inline">{name}</span>
        <ChevronDown className={cn('h-3.5 w-3.5 transition-transform', profileOpen && 'rotate-180')} aria-hidden />
      </button>

      <AnimatePresence>
        {profileOpen && (
          <motion.div
            role="menu"
            aria-label="Profile menu"
            initial={{ opacity: 0, y: reduced ? 0 : -8, scale: reduced ? 1 : 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: reduced ? 0 : -6, scale: reduced ? 1 : 0.98 }}
            transition={{ duration: reduced ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] as const }}
            className="absolute right-0 top-[calc(100%+10px)] z-50 w-60 overflow-hidden rounded-xl border border-white/10 bg-ink-900/95 p-2 shadow-[0_24px_80px_rgba(0,0,0,0.55)] backdrop-blur-xl"
          >
            <div className="border-b border-white/[0.07] px-3 py-3">
              <p className="truncate text-sm text-white">{name}</p>
              <p className="mt-1 truncate text-xs text-chrome-500">{profile?.email ?? 'Signed in'}</p>
            </div>
            <div className="py-1">
              <Link href="/" role="menuitem" className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-chrome-300 transition-colors hover:bg-white/[0.05] hover:text-white">
                <Compass className="h-4 w-4" aria-hidden /> Explore Website
              </Link>
              {canAccessAdmin && (
                <Link href="/admin" role="menuitem" className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-chrome-300 transition-colors hover:bg-white/[0.05] hover:text-white">
                  <LayoutDashboard className="h-4 w-4" aria-hidden /> Admin Dashboard
                </Link>
              )}
              <Link href="/profile" role="menuitem" className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-chrome-300 transition-colors hover:bg-white/[0.05] hover:text-white">
                <UserRound className="h-4 w-4" aria-hidden /> Profile
              </Link>
              {isClient && (
                <Link href="/client/conversations" role="menuitem" className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-chrome-300 transition-colors hover:bg-white/[0.05] hover:text-white">
                  <Building2 className="h-4 w-4" aria-hidden /> Client workspace
                </Link>
              )}
              <button type="button" role="menuitem" onClick={() => void signOut()} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm text-chrome-300 transition-colors hover:bg-white/[0.05] hover:text-white">
                <LogOut className="h-4 w-4" aria-hidden /> Sign out
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  return (
    <header className={cn('sticky top-0 z-50 w-full transition-all duration-500', scrolled ? 'glass-panel border-x-0 border-t-0' : 'bg-transparent')}>
      {settings.announcement_enabled && settings.announcement_text && (
        <div className="border-b border-white/[0.07] bg-ink-950/80 px-gutter py-2 text-center text-[0.68rem] uppercase tracking-[0.18em] text-chrome-400">
          {settings.announcement_text}
        </div>
      )}
      <div className="shell flex h-[76px] items-center justify-between gap-6">
        <Link href="/" aria-label={`${settings.studio_name} home`} className="group">
          {customLogo ? (
            <img src={customLogo} alt={settings.studio_name} className="h-9 max-w-[170px] object-contain object-left transition-opacity group-hover:opacity-80" />
          ) : (
            <Logo animated={!reduced} className="transition-opacity group-hover:opacity-80" />
          )}
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-7 lg:flex">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative py-2 text-[0.78rem] font-medium tracking-wide transition-colors hover:text-white',
                  active ? 'text-white' : 'text-chrome-400',
                )}
              >
                {link.label}
                {active && <span className="absolute -bottom-0.5 left-0 h-px w-full bg-gradient-to-r from-electric-400 to-violet-400" />}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          {authReady && !profile && (
            <>
              <Link href="/login" className="hidden text-xs font-medium text-chrome-400 transition-colors hover:text-white lg:inline-flex">
                Sign in
              </Link>
              <Link href="/login?mode=signup" className="hidden text-xs font-medium text-chrome-400 transition-colors hover:text-white lg:inline-flex">
                Create account
              </Link>
            </>
          )}
          {profile && profileMenu}
          <Link href="/contact" className="hidden btn-secondary !px-5 !py-2.5 sm:inline-flex">
            Start a project <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/10 text-chrome-200 transition-colors hover:border-electric-400/50 lg:hidden"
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

      <AnimatePresence>
        {open && (
          <motion.div
            ref={menuRef}
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: reduced ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-white/[0.07] bg-ink-950/97 lg:hidden"
          >
            <nav aria-label="Mobile navigation" className="shell flex flex-col py-6">
              {NAV_LINKS.map((link, index) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="flex items-center justify-between border-b border-white/[0.06] py-4 font-display text-2xl text-chrome-200"
                >
                  <span>{link.label}</span>
                  <span className="text-[0.65rem] text-chrome-500">0{index + 1}</span>
                </Link>
              ))}
              <div className="mt-7 grid gap-3">
                {authReady && !profile && (
                  <>
                    <Link href="/login" className="flex items-center justify-center text-sm text-chrome-300 transition-colors hover:text-white">Sign in</Link>
                    <Link href="/login?mode=signup" className="flex items-center justify-center text-sm text-chrome-300 transition-colors hover:text-white">Create account</Link>
                  </>
                )}
                {profile && (
                  <>
                    <span className="text-center text-xs text-chrome-500">{name}</span>
                    <Link href="/" className="flex items-center justify-center text-sm text-chrome-300 transition-colors hover:text-white">Explore Website</Link>
                    {canAccessAdmin && <Link href="/admin" className="flex items-center justify-center text-sm text-chrome-300 transition-colors hover:text-white">Admin Dashboard</Link>}
                    <Link href="/profile" className="flex items-center justify-center text-sm text-chrome-300 transition-colors hover:text-white">Profile</Link>
                    {isClient && <Link href="/client/conversations" className="flex items-center justify-center text-sm text-chrome-300 transition-colors hover:text-white">Client workspace</Link>}
                    <button type="button" onClick={() => void signOut()} className="flex items-center justify-center text-sm text-chrome-300 transition-colors hover:text-white">Sign out</button>
                  </>
                )}
              </div>
              <Link href="/contact" className="btn-primary mt-4 w-full">
                Start a project <ArrowUpRight className="h-4 w-4" aria-hidden />
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
