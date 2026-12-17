'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Activity, ArrowUpRight, Box, ChartNoAxesCombined, FileText, FolderClosed, Images, Inbox,
  LayoutDashboard, LogOut, Menu, MessagesSquare, Newspaper, Paperclip, Settings2, ShieldCheck,
  Tags, Users, X,
} from 'lucide-react';
import { HearthLogo } from '@/components/hearth/HearthLogo';
import { useDialogAccessibility } from './ui';
import { cn } from '@/lib/utils';

type NavItem = {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  adminOnly?: boolean;
};

const NAV_GROUPS: { label: string; items: NavItem[] }[] = [
  {
    label: 'Workspace',
    items: [
      { href: '/admin', label: 'Overview', icon: LayoutDashboard },
      { href: '/admin/projects', label: 'Projects', icon: FolderClosed },
      { href: '/admin/services', label: 'Services', icon: ChartNoAxesCombined },
      { href: '/admin/team', label: 'Team', icon: Users },
      { href: '/admin/testimonials', label: 'Testimonials', icon: MessagesSquare },
      { href: '/admin/insights', label: 'Insights', icon: Newspaper },
    ],
  },
  {
    label: 'Clients',
    items: [
      { href: '/admin/inquiries', label: 'Inquiries', icon: FileText, adminOnly: true },
      { href: '/admin/conversations', label: 'Client conversations', icon: Inbox, adminOnly: true },
      { href: '/admin/client-files', label: 'Client files', icon: Paperclip, adminOnly: true },
      { href: '/admin/data-requests', label: 'Privacy requests', icon: ShieldCheck, adminOnly: true },
    ],
  },
  {
    label: 'Library',
    items: [
      { href: '/admin/3d-assets', label: '3D assets', icon: Box },
      { href: '/admin/media', label: 'Media library', icon: Images },
      { href: '/admin/taxonomy', label: 'Categories & tech', icon: Tags },
      { href: '/admin/service-categories', label: 'Service categories', icon: Tags, adminOnly: true },
    ],
  },
  {
    label: 'System',
    items: [
      { href: '/admin/activity', label: 'Activity', icon: Activity, adminOnly: true },
      { href: '/admin/settings', label: 'Website settings', icon: Settings2, adminOnly: true },
    ],
  },
];

const ALL_NAV = NAV_GROUPS.flatMap((group) => group.items);

export function AdminShell({ children, email, role }: { children: React.ReactNode; email: string | null; role: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const closeNav = useCallback(() => setOpen(false), []);
  useDialogAccessibility(open, closeNav, navRef);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  async function logout() {
    await fetch('/api/admin/logout', { method: 'POST' });
    window.location.href = '/exit';
  }

  const current = [...ALL_NAV]
    .sort((a, b) => b.href.length - a.href.length)
    .find((item) => pathname === item.href || (item.href !== '/admin' && pathname.startsWith(item.href)));

  const sidebar = (
    <div className="flex h-full flex-col bg-hearth-deep">
      <div className="flex h-[72px] shrink-0 items-center gap-3 border-b border-hearth-line px-5">
        <Link href="/admin" onClick={() => setOpen(false)} aria-label="Admin overview" className="inline-flex items-center">
          <HearthLogo studioName="Veyra Studio" />
        </Link>
        <span className="h-tag ml-auto px-2.5 py-1 text-[0.7rem]">{role === 'admin' ? 'Admin' : 'Editor'}</span>
      </div>

      <nav aria-label="Admin navigation" className="flex-1 overflow-y-auto px-3 py-5">
        {NAV_GROUPS.map((group) => {
          const items = group.items.filter((item) => !item.adminOnly || role === 'admin');
          if (items.length === 0) return null;
          return (
            <div key={group.label} className="mb-6 last:mb-0">
              <p className="h-label mb-2 px-3 text-[0.72rem] text-hearth-muted-2">{group.label}</p>
              <ul className="space-y-0.5">
                {items.map((item) => {
                  const active = pathname === item.href || (item.href !== '/admin' && pathname.startsWith(item.href));
                  const Icon = item.icon;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setOpen(false)}
                        aria-current={active ? 'page' : undefined}
                        className={cn(
                          'flex items-center gap-3 rounded-hearth-sm px-3 py-2.5 text-sm transition-colors duration-160',
                          active
                            ? 'bg-hearth-clay-soft text-hearth-ink'
                            : 'text-hearth-muted hover:bg-hearth-surface hover:text-hearth-ink',
                        )}
                      >
                        <Icon className={cn('h-4 w-4 shrink-0', active ? 'text-hearth-clay' : 'text-hearth-muted-2')} aria-hidden />
                        <span className="truncate">{item.label}</span>
                        {active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-hearth-clay" aria-hidden />}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      <div className="shrink-0 border-t border-hearth-line p-4">
        <div className="rounded-hearth-sm border border-hearth-line bg-hearth-paper p-3">
          <p className="truncate text-xs text-hearth-ink-2" title={email ?? ''}>
            {email ?? 'Signed in'}
          </p>
          <p className="mt-1 text-[0.72rem] text-hearth-muted-2">Role: {role}</p>
          <div className="mt-3 flex items-center gap-2">
            <Link href="/" target="_blank" className="h-btn h-btn-ghost h-btn-sm min-w-0 flex-1 justify-start !px-2 text-xs">
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden />
              View site
            </Link>
            <button
              type="button"
              onClick={() => void logout()}
              className="h-icon-btn h-9 w-9 shrink-0"
              aria-label="Log out"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden />
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-hearth-paper">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[272px] border-r border-hearth-line lg:block">{sidebar}</aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close sidebar"
            className="absolute inset-0 bg-black/70"
            onClick={() => setOpen(false)}
          />
          <aside
            ref={navRef}
            id="admin-mobile-navigation"
            className="h-sheet absolute inset-y-0 left-0 w-[288px] border-r border-hearth-line-strong shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-label="Admin navigation"
          >
            {sidebar}
          </aside>
        </div>
      )}

      <div className="lg:pl-[272px]">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-hearth-line bg-hearth-paper/90 px-4 backdrop-blur-md md:px-8">
          <button
            type="button"
            className="h-icon-btn h-10 w-10 lg:hidden"
            onClick={() => setOpen(true)}
            aria-label="Open admin navigation"
            aria-expanded={open}
            aria-controls={open ? 'admin-mobile-navigation' : undefined}
          >
            {open ? <X className="h-4 w-4" aria-hidden /> : <Menu className="h-4 w-4" aria-hidden />}
          </button>
          <p className="flex min-w-0 items-center gap-2 text-sm text-hearth-muted">
            <span className="hidden sm:inline">Studio</span>
            <span className="hidden text-hearth-muted-2 sm:inline" aria-hidden>
              /
            </span>
            <span className="truncate text-hearth-ink">{current?.label ?? 'Admin'}</span>
          </p>
          <span className="ml-auto shrink-0 text-xs text-hearth-muted-2">
            {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
          </span>
        </header>
        <div className="mx-auto w-full max-w-[1280px] px-5 py-8 md:px-8 md:py-11">{children}</div>
      </div>
    </div>
  );
}
