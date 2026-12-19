'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Activity, ArrowUpRight, Box, ChartNoAxesCombined, FileText, FolderClosed, Images, Inbox,
  LayoutDashboard, LogOut, Menu, MessagesSquare, Newspaper, Paperclip, Settings2, ShieldCheck,
  Tags, Users, X,
} from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { useDialogAccessibility } from './ui';
import { cn } from '@/lib/utils';

type NavItem = {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  adminOnly?: boolean;
};

const NAV: NavItem[] = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/projects', label: 'Projects', icon: FolderClosed },
  { href: '/admin/services', label: 'Services', icon: ChartNoAxesCombined },
  { href: '/admin/team', label: 'Team', icon: Users },
  { href: '/admin/testimonials', label: 'Testimonials', icon: MessagesSquare },
  { href: '/admin/insights', label: 'Insights', icon: Newspaper },
  { href: '/admin/inquiries', label: 'Inquiries', icon: FileText, adminOnly: true },
  { href: '/admin/conversations', label: 'Client conversations', icon: Inbox, adminOnly: true },
  { href: '/admin/client-files', label: 'Client files', icon: Paperclip, adminOnly: true },
  { href: '/admin/data-requests', label: 'Privacy requests', icon: ShieldCheck, adminOnly: true },
  { href: '/admin/3d-assets', label: '3D assets', icon: Box },
  { href: '/admin/activity', label: 'Activity', icon: Activity, adminOnly: true },
  { href: '/admin/media', label: 'Media library', icon: Images },
  { href: '/admin/taxonomy', label: 'Categories & tech', icon: Tags },
  { href: '/admin/service-categories', label: 'Service categories', icon: Tags, adminOnly: true },
  { href: '/admin/settings', label: 'Website settings', icon: Settings2, adminOnly: true },
];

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

  const sidebar = (
    <div className="flex h-full flex-col bg-ink-950">
      <div className="flex h-[76px] items-center border-b border-[color:var(--line)] px-6">
        <Link href="/admin" onClick={() => setOpen(false)} aria-label="Admin overview">
          <Logo markClassName="h-8 w-8" />
        </Link>
        <span className="ml-auto rounded-full border border-ember-400/25 bg-ember-400/10 px-2.5 py-1 text-[0.6rem] uppercase tracking-[0.14em] text-ember-300">{role === 'admin' ? 'Admin' : 'Editor'}</span>
      </div>
      <nav aria-label="Admin navigation" className="flex-1 overflow-y-auto px-3 py-5">
        <p className="mb-3 px-3 text-[0.6rem] uppercase tracking-[0.22em] text-mercury-500">Workspace</p>
        <ul className="space-y-1">
          {NAV.filter((item) => !item.adminOnly || role === 'admin').map((item) => {
            const active = pathname === item.href || (item.href !== '/admin' && pathname.startsWith(item.href));
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors',
                    active ? 'bg-white/[0.07] text-bone' : 'text-ash hover:bg-white/[0.04] hover:text-bone',
                  )}
                >
                  <Icon className="h-4 w-4" aria-hidden />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="border-t border-[color:var(--line)] p-4">
        <div className="mb-3 truncate text-xs text-ash" title={email ?? ''}>{email ?? 'Signed in'}</div>
        <div className="mb-4 text-[0.62rem] uppercase tracking-[0.14em] text-mercury-500">Role: {role}</div>
        <div className="flex gap-2">
          <Link href="/welcome" target="_blank" className="btn-ghost flex-1 !justify-start !px-3 text-xs">
            View site <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
          <button type="button" onClick={logout} className="btn-ghost !px-3 text-xs" aria-label="Log out">
            <LogOut className="h-3.5 w-3.5" aria-hidden />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-ink-900">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] border-r border-[color:var(--line)] lg:block">{sidebar}</aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" aria-label="Close sidebar" className="absolute inset-0 bg-black/70" onClick={() => setOpen(false)} />
          <aside ref={navRef} id="admin-mobile-navigation" className="absolute inset-y-0 left-0 w-[280px] border-r border-[color:var(--line)]" role="dialog" aria-modal="true" aria-label="Admin navigation">
            {sidebar}
          </aside>
        </div>
      )}

      <div className="lg:pl-[264px]">
        <header className="sticky top-0 z-30 flex h-[64px] items-center gap-4 border-b border-[color:var(--line)] bg-ink-900/95 px-5 backdrop-blur md:px-8">
          <button type="button" className="rounded-lg border border-[color:var(--line)] p-2 text-mercury-300 lg:hidden" onClick={() => setOpen(true)} aria-label="Open admin navigation" aria-expanded={open} aria-controls={open ? 'admin-mobile-navigation' : undefined}>
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
          <span className="text-xs uppercase tracking-[0.18em] text-mercury-500">VEYRA / CMS</span>
          <span className="ml-auto text-xs text-mercury-500">{new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
        </header>
        <div className="mx-auto w-full max-w-[1240px] px-5 py-9 md:px-8 md:py-12">{children}</div>
      </div>
    </div>
  );
}
