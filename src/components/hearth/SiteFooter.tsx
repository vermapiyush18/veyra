import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { HearthLogo } from '@/components/hearth/HearthLogo';
import type { Service, SiteSettings } from '@/lib/types';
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

export function SiteFooter({ settings, services = [] }: { settings: SiteSettings; services?: Service[] }) {
  const customLogo = publicMediaUrl(settings.logo_path, 'site-assets');
  const whatsappHref = whatsappUrl(settings.whatsapp_number);
  const phoneHref = settings.phone ? `tel:${settings.phone.replace(/[^\d+]/g, '')}` : null;
  const socials = [
    { label: 'LinkedIn', href: safeExternalUrl(settings.social_linkedin) },
    { label: 'Instagram', href: safeExternalUrl(settings.social_instagram) },
    { label: 'GitHub', href: safeExternalUrl(settings.social_github) },
    { label: 'X', href: safeExternalUrl(settings.social_x) },
  ].filter((item): item is { label: string; href: string } => Boolean(item.href));

  return (
    <footer className="relative overflow-hidden border-t border-hearth-line bg-[#050808]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_70%_at_80%_0%,rgba(32,184,154,0.1),transparent_60%),radial-gradient(ellipse_40%_50%_at_10%_100%,rgba(130,221,240,0.06),transparent_60%)]" aria-hidden />
      <div className="h-shell grid gap-10 border-b border-hearth-line py-16 md:py-20 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-6">
          <h2 className="h-display-md max-w-xl">Let&apos;s shape something worth building.</h2>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link href="/contact" className="h-btn h-btn-primary w-full sm:w-auto">
              Start a project
              <ArrowUpRight className="h-4 w-4" aria-hidden />
            </Link>
            {settings.email && (
              <a
                href={`mailto:${settings.email}`}
                className="h-link inline-flex min-h-[48px] items-center justify-center px-2 text-sm sm:justify-start"
              >
                {settings.email}
              </a>
            )}
          </div>
        </div>

        <div className="grid gap-10 sm:grid-cols-2 lg:col-span-6 lg:grid-cols-3">
          <div>
            <p className="h-label">Navigate</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {NAV.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-hearth-muted transition-colors duration-150 hover:text-hearth-ink">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="h-label">Connect</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {!whatsappHref && !phoneHref && socials.length === 0 && (
                <li>
                  <Link href="/contact" className="text-hearth-muted transition-colors duration-150 hover:text-hearth-ink">
                    Start a conversation
                  </Link>
                </li>
              )}
              {whatsappHref && (
                <li>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-hearth-muted transition-colors duration-150 hover:text-hearth-ink"
                  >
                    WhatsApp
                  </a>
                </li>
              )}
              {phoneHref && (
                <li>
                  <a href={phoneHref} className="text-hearth-muted transition-colors duration-150 hover:text-hearth-ink">
                    {settings.phone}
                  </a>
                </li>
              )}
              {socials.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-hearth-muted transition-colors duration-150 hover:text-hearth-ink"
                  >
                    {social.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          {services.length > 0 && (
            <div>
              <p className="h-label">Services</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                {services.slice(0, 8).map((service) => (
                  <li key={service.id}>
                    <Link
                      href={`/services/${service.slug}`}
                      className="text-hearth-muted transition-colors duration-150 hover:text-hearth-ink"
                    >
                      {service.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      <div className="h-shell grid gap-10 border-b border-hearth-line py-10 md:grid-cols-12">
        <div className="md:col-span-5">
          <HearthLogo studioName={settings.studio_name} customLogo={customLogo} />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-hearth-muted">
            {settings.footer_text || settings.description}
          </p>
        </div>
        {settings.address && (
          <div className="md:col-span-4">
            <p className="h-label">Studio</p>
            <address className="mt-4 max-w-[240px] whitespace-pre-line text-sm not-italic leading-relaxed text-hearth-muted">
              {settings.address}
            </address>
          </div>
        )}
        <div className="md:col-span-3 md:text-right">
          <p className="text-sm leading-relaxed text-hearth-muted">
            {settings.tagline || 'Independent digital studio'}
          </p>
          <p className="mt-4 text-[0.8rem] text-hearth-muted-2">
            © {new Date().getFullYear()} {settings.studio_name}
          </p>
        </div>
      </div>

      <div className="h-shell flex flex-col gap-4 py-7 text-[0.8rem] text-hearth-muted-2 sm:flex-row sm:items-center sm:justify-between">
        <p>All rights reserved / VEYRA Studio</p>
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          <Link href="/privacy" className="transition-colors duration-150 hover:text-hearth-ink">
            Privacy
          </Link>
          <Link href="/cookies" className="transition-colors duration-150 hover:text-hearth-ink">
            Cookies
          </Link>
          <Link href="/data-requests" className="transition-colors duration-150 hover:text-hearth-ink">
            Data requests
          </Link>
          <Link href="/terms" className="transition-colors duration-150 hover:text-hearth-ink">
            Terms
          </Link>
          <Link href="/login" className="transition-colors duration-150 hover:text-hearth-ink">
            Sign in
          </Link>
        </div>
      </div>
    </footer>
  );
}
