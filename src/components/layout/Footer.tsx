import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { ApertureField } from '@/components/design/Aperture';
import { SectionLabel } from '@/components/design/Editorial';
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

export function Footer({ settings, services = [] }: { settings: SiteSettings; services?: Service[] }) {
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
    <footer className="relative overflow-hidden border-t border-[color:var(--line)] bg-obsidian">
      <ApertureField
        muted
        className="pointer-events-none absolute -bottom-[36%] -right-[18%] hidden h-[760px] w-[760px] opacity-40 lg:block"
      />
      <div className="shell relative">
        <div className="grid gap-12 border-b border-[color:var(--line)] py-16 md:py-20 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <SectionLabel>Next / Conversation</SectionLabel>
            <h2 className="mt-6 max-w-2xl font-display text-display-sm font-medium text-bone md:text-display-md">
              Let&apos;s shape something <span className="editorial-emphasis">worth building.</span>
            </h2>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link href="/contact" className="btn-primary w-full sm:w-auto">
                Start a project <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
              {settings.email && (
                <a
                  href={`mailto:${settings.email}`}
                  className="link-editorial inline-flex min-h-[44px] items-center justify-center px-2 text-sm text-ash transition-colors duration-180 hover:text-bone sm:justify-start"
                >
                  {settings.email}
                </a>
              )}
            </div>
          </div>

          <div className="grid gap-10 sm:grid-cols-2 xl:grid-cols-3 lg:col-span-5">
            <div>
              <p className="font-mono text-[0.62rem] uppercase tracking-[0.2em] text-mercury-500">Navigate</p>
              <ul className="mt-5 space-y-2.5 text-sm">
                {NAV.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="link-editorial text-ash transition-colors duration-180 hover:text-bone"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="font-mono text-[0.62rem] uppercase tracking-[0.2em] text-mercury-500">Connect</p>
              <ul className="mt-5 space-y-2.5 text-sm">
                {!whatsappHref && !phoneHref && socials.length === 0 && (
                  <li>
                    <Link
                      href="/contact"
                      className="link-editorial text-ash transition-colors duration-180 hover:text-bone"
                    >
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
                      className="link-editorial text-ash transition-colors duration-180 hover:text-bone"
                    >
                      WhatsApp
                    </a>
                  </li>
                )}
                {phoneHref && (
                  <li>
                    <a
                      href={phoneHref}
                      className="link-editorial text-ash transition-colors duration-180 hover:text-bone"
                    >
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
                      className="link-editorial text-ash transition-colors duration-180 hover:text-bone"
                    >
                      {social.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {services.length > 0 && (
              <div>
                <p className="font-mono text-[0.62rem] uppercase tracking-[0.2em] text-mercury-500">Services</p>
                <ul className="mt-5 space-y-2.5 text-sm">
                  {services.slice(0, 8).map((service) => (
                    <li key={service.id}>
                      <Link
                        href={`/services/${service.slug}`}
                        className="link-editorial text-ash transition-colors duration-180 hover:text-bone"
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

        <div className="grid gap-10 border-b border-[color:var(--line)] py-10 md:grid-cols-12">
          <div className="md:col-span-5">
            {customLogo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={customLogo} alt={settings.studio_name} className="h-9 max-w-[180px] object-contain object-left" />
            ) : (
              <Logo />
            )}
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-ash">
              {settings.footer_text || settings.description}
            </p>
          </div>
          {settings.address && (
            <div className="md:col-span-4">
              <p className="font-mono text-[0.62rem] uppercase tracking-[0.2em] text-mercury-500">Studio</p>
              <address className="mt-5 max-w-[220px] whitespace-pre-line text-sm not-italic leading-relaxed text-ash">
                {settings.address}
              </address>
            </div>
          )}
          <div className="md:col-span-3 md:text-right">
            <p className="font-mono text-[0.62rem] uppercase tracking-[0.2em] text-mercury-500">
              {settings.tagline || 'Independent digital studio'}
            </p>
            <p className="mt-5 font-mono text-[0.6rem] uppercase tracking-[0.16em] text-mercury-500">
              © {new Date().getFullYear()} {settings.studio_name}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-5 py-8 text-xs text-mercury-500 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono text-[0.6rem] uppercase tracking-[0.14em]">
            Veyra Studio by Jashan &amp; Piyush / All rights reserved
          </p>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <Link href="/privacy" className="link-editorial transition-colors duration-180 hover:text-bone">
              Privacy
            </Link>
            <Link href="/cookies" className="link-editorial transition-colors duration-180 hover:text-bone">
              Cookies
            </Link>
            <Link href="/data-requests" className="link-editorial transition-colors duration-180 hover:text-bone">
              Data requests
            </Link>
            <Link href="/terms" className="link-editorial transition-colors duration-180 hover:text-bone">
              Terms
            </Link>
            <Link href="/login" className="link-editorial transition-colors duration-180 hover:text-bone">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
