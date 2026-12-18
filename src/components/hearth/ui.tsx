import Link from 'next/link';
import { ArrowRight, ArrowUpRight, ChevronRight, Plus } from 'lucide-react';
import { JsonLd } from '@/components/hearth/JsonLd';
import { breadcrumbList, faqPageSchema, type Crumb, type FaqEntry } from '@/lib/hearth-seo';
import type { SiteSettings } from '@/lib/types';
import { cn } from '@/lib/utils';

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="h-crumbs">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={`${item.name}-${index}`} className="flex items-center gap-1.5">
              {index > 0 && <ChevronRight className="h-3.5 w-3.5 text-hearth-muted-2" aria-hidden />}
              {isLast ? (
                <span aria-current="page">{item.name}</span>
              ) : item.path ? (
                <Link href={item.path}>{item.name}</Link>
              ) : (
                <span>{item.name}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/**
 * Shared inner-page header. Renders BreadcrumbList JSON-LD from the same crumbs
 * so structured data always matches the visible trail.
 */
export function PageHeader({
  title,
  lede,
  crumbs,
  children,
  aside,
  visual,
  className,
}: {
  title: React.ReactNode;
  lede?: React.ReactNode;
  crumbs?: Crumb[];
  children?: React.ReactNode;
  aside?: React.ReactNode;
  visual?: React.ReactNode;
  className?: string;
}) {
  return (
    <header className={cn('relative overflow-hidden border-b border-hearth-line', className)}>
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_70%_at_10%_20%,rgba(32,184,154,0.14),transparent_58%),radial-gradient(ellipse_45%_55%_at_85%_25%,rgba(130,221,240,0.10),transparent_55%),radial-gradient(ellipse_35%_45%_at_70%_80%,rgba(214,198,163,0.10),transparent_60%)]"
        aria-hidden
      />
      <div className="pointer-events-none absolute inset-0 opacity-[0.35]" aria-hidden style={{backgroundImage:'linear-gradient(rgba(214,198,163,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(214,198,163,0.05) 1px, transparent 1px)', backgroundSize:'88px 88px'}} />
      {crumbs && <JsonLd data={breadcrumbList(crumbs)} />}
      <div className="h-shell relative pb-10 pt-8 md:pb-16 md:pt-12">
        {crumbs && <Breadcrumbs items={crumbs} />}
        <div className={cn('mt-8 grid items-end gap-8', (aside || visual) ? 'lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-10' : undefined)}>
          <div className="relative z-[2]">
            <div className="mb-5 flex items-center gap-3">
              <span className="inline-block h-px w-8 bg-[var(--h-clay)]" aria-hidden />
              <span className="h-label">Veyra Studio</span>
            </div>
            <h1 className="h-display-lg max-w-4xl">{title}</h1>
            {lede && <p className="h-lede mt-6">{lede}</p>}
            {children}
          </div>
          {(visual || aside) && (
            <div className="relative min-w-0">
              {visual ? <div className="relative">{visual}</div> : aside}
            </div>
          )}
        </div>
        {aside && visual ? <div className="mt-8">{aside}</div> : null}
      </div>
      <div className="h-glow-line" aria-hidden />
    </header>
  );
}

export function SectionIntro({
  title,
  lede,
  action,
  className,
}: {
  title: React.ReactNode;
  lede?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-col gap-6 md:flex-row md:items-end md:justify-between', className)}>
      <div className="max-w-2xl">
        <h2 className="h-display-md">{title}</h2>
        {lede && <p className="h-body mt-4">{lede}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="h-card h-grain p-8 md:p-12">
      <h2 className="h-title">{title}</h2>
      <p className="h-body mt-3">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function CtaBand({
  settings,
  title = 'Tell us what you are building.',
  description = 'Share the brief, the constraints and what needs to change. We will reply with an honest view of the scope and the next step.',
  primary = { href: '/contact', label: 'Start a conversation' },
  secondary,
}: {
  settings: SiteSettings;
  title?: string;
  description?: string;
  primary?: { href: string; label: string };
  secondary?: { href: string; label: string };
}) {
  return (
    <section className="border-t border-hearth-line">
      <div className="h-shell py-20 md:py-28">
        <div className="h-well h-grain h-spectrum relative overflow-hidden px-6 py-12 md:px-14 md:py-16">
          <div
            className="pointer-events-none absolute -right-10 -top-10 h-56 w-56 rounded-full border border-hearth-clay/20"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute -right-2 -top-2 h-40 w-40 rounded-full border border-hearth-violet/15"
            aria-hidden
            style={{boxShadow:'0 0 0 28px rgba(49,91,89,0.04), 0 0 0 56px rgba(118,85,139,0.03)'}}
          />
          <div className="max-w-3xl">
            <h2 className="h-display-md">{title}</h2>
            <p className="h-lede mt-5">{description}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <Link href={primary.href} className="h-btn h-btn-primary">
                {primary.label}
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </Link>
              {secondary && (
                <Link href={secondary.href} className="h-btn h-btn-secondary">
                  {secondary.label}
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              )}
              {settings.email && (
                <a href={`mailto:${settings.email}`} className="h-link ml-1 inline-flex min-h-[48px] items-center px-2 text-sm">
                  {settings.email}
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function FaqSection({
  title = 'Questions people ask first.',
  lede,
  items,
  id = 'faq',
}: {
  title?: string;
  lede?: string;
  items: FaqEntry[];
  id?: string;
}) {
  return (
    <section aria-labelledby={`${id}-title`} className="border-t border-hearth-line">
      <JsonLd data={faqPageSchema(items)} />
      <div className="h-shell grid gap-10 py-20 md:py-28 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div>
          <h2 id={`${id}-title`} className="h-display-sm">
            {title}
          </h2>
          {lede && <p className="h-body mt-4">{lede}</p>}
        </div>
        <div className="border-t border-hearth-line">
          {items.map((item) => (
            <details key={item.question} className="group border-b border-hearth-line py-5">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-6 text-base font-medium leading-snug text-hearth-ink [&::-webkit-details-marker]:hidden">
                <span>{item.question}</span>
                <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-hearth-line-strong text-hearth-muted transition-colors group-open:border-hearth-clay group-open:text-hearth-clay">
                  <Plus className="h-3.5 w-3.5 transition-transform duration-180 group-open:rotate-45" aria-hidden />
                </span>
              </summary>
              <p className="h-body mt-3 pr-8 text-[0.975rem]">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function TextLink({
  href,
  children,
  className,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Link href={href} className={cn('h-link inline-flex items-center gap-1.5', className)}>
      {children}
    </Link>
  );
}
