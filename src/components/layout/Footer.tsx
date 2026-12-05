import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import type { SiteSettings } from '@/lib/types';
import { publicMediaUrl } from '@/lib/media';
import { safeExternalUrl, whatsappUrl } from '@/lib/utils';

const NAV = [
  { href: '/projects', label: 'Work' },
  { href: '/services', label: 'Services' },
  { href: '/about', label: 'Studio' },
  { href: '/team', label: 'Team' },
  { href: '/process', label: 'Process' },
  { href: '/blog', label: 'Blog' },
  { href: '/contact', label: 'Contact' },
];

export function Footer({ settings }: { settings: SiteSettings }) {
  const customLogo = publicMediaUrl(settings.logo_path, 'site-assets');
  const whatsappHref = whatsappUrl(settings.whatsapp_number);
  const socials = [
    { label: 'LinkedIn', href: safeExternalUrl(settings.social_linkedin) },
    { label: 'Instagram', href: safeExternalUrl(settings.social_instagram) },
    { label: 'GitHub', href: safeExternalUrl(settings.social_github) },
    { label: 'X', href: safeExternalUrl(settings.social_x) },
  ].filter((item): item is { label: string; href: string } => Boolean(item.href));

  return (
    <footer className="relative overflow-hidden border-t border-white/[0.07] bg-ink-950 pt-20">
      <div className="pointer-events-none absolute -bottom-48 left-1/2 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-electric-500/[0.07] blur-[140px]" />
      <div className="shell relative">
        <div className="grid gap-14 pb-16 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            {customLogo
              ? <img src={customLogo} alt={settings.studio_name} className="h-9 max-w-[180px] object-contain object-left" />
              : <Logo />}
            <p className="mt-7 max-w-xs text-sm leading-relaxed text-chrome-400">
              {settings.footer_text || settings.description}
            </p>
          </div>

          <div>
            <p className="mb-5 text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-chrome-500">Navigate</p>
            <ul className="space-y-3 text-sm text-chrome-300">
              {NAV.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="transition-colors hover:text-white">{item.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="mb-5 text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-chrome-500">Contact</p>
            <ul className="space-y-3 text-sm text-chrome-300">
              <li><Link href="/contact" className="transition-colors hover:text-white">Project inquiry</Link></li>
              {settings.email && <li><a href={`mailto:${settings.email}`} className="break-all transition-colors hover:text-white">{settings.email}</a></li>}
              {whatsappHref && <li><a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-white">WhatsApp</a></li>}
              {settings.address && <li className="max-w-[220px] leading-relaxed text-chrome-400">{settings.address}</li>}
            </ul>
            {socials.length > 0 && (
              <ul className="mt-6 flex flex-wrap gap-x-4 gap-y-2 text-xs text-chrome-400">
                {socials.map((social) => (
                  <li key={social.label}>
                    <a href={social.href} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-white">
                      {social.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="surface-card p-6">
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-chrome-500">Have a project in mind?</p>
            <p className="mt-4 font-display text-xl leading-snug text-white">Let&apos;s shape something worth building.</p>
            <Link href="/contact" className="btn-secondary mt-6 w-full !py-2.5 text-xs">
              Start a conversation <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t border-white/[0.07] py-8 text-xs text-chrome-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {settings.studio_name}. All rights reserved.</p>
          <div className="flex gap-6">
            <Link href="/privacy" className="transition-colors hover:text-chrome-200">Privacy</Link>
            <Link href="/cookies" className="transition-colors hover:text-chrome-200">Cookies</Link>
            <Link href="/data-requests" className="transition-colors hover:text-chrome-200">Data requests</Link>
            <Link href="/terms" className="transition-colors hover:text-chrome-200">Terms</Link>
            <Link href="/login" className="transition-colors hover:text-chrome-200">Sign in</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
