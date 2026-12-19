import type { ReactNode } from 'react';
import { ApertureMark, SignalRing } from '@/components/design/Aperture';
import { EditorialHeading, SectionLabel } from '@/components/design/Editorial';
import { cn } from '@/lib/utils';

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  className,
  action,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: string;
  align?: 'left' | 'center';
  className?: string;
  action?: ReactNode;
}) {
  return (
    <div
      className={cn(
        'flex flex-col gap-7 md:flex-row md:items-end md:justify-between',
        align === 'center' && 'md:flex-col md:items-center md:text-center',
        className,
      )}
    >
      <div className={cn('max-w-4xl', align === 'center' && 'mx-auto')}>
        {eyebrow && <SectionLabel className="mb-5">{eyebrow}</SectionLabel>}
        <EditorialHeading as="h2" variant="section">
          {title}
        </EditorialHeading>
        {description && (
          <p className={cn('mt-5 max-w-[62ch] text-base leading-[1.7] text-ash', align === 'center' && 'mx-auto')}>
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function PageIntro({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <section className="site-intro relative overflow-hidden border-b border-[color:var(--line)] pb-16 pt-32 md:pb-24 md:pt-44">
      <div
        className="pointer-events-none absolute -right-[24vw] top-[-16vw] hidden h-[62vw] w-[62vw] opacity-35 lg:block"
        aria-hidden="true"
      >
        <SignalRing className="h-full w-full" />
      </div>
      <div className="shell relative">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-9">
            <SectionLabel>{eyebrow}</SectionLabel>
            <EditorialHeading as="h1" variant="display" className="mt-7 max-w-6xl">
              {title}
            </EditorialHeading>
            {description && (
              <p className="mt-7 max-w-[64ch] text-base leading-[1.7] text-ash md:text-lg">{description}</p>
            )}
            {children}
          </div>
          <div className="hidden lg:col-span-3 lg:flex lg:items-start lg:justify-end">
            <div className="relative mt-20 aspect-square w-full max-w-[220px]">
              <SignalRing className="opacity-70" />
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-mono text-[0.55rem] uppercase tracking-[0.22em] text-mercury-500">Studio index</span>
                <span className="mt-2 font-serif text-4xl italic leading-none text-bone/80">V</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function EmptyState({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return (
    <div className="relative flex min-h-[260px] flex-col justify-center overflow-hidden border border-[color:var(--line)] bg-obsidian/60 p-8 md:p-12">
      <ApertureMark className="pointer-events-none absolute -right-10 -top-12 h-44 w-44 opacity-[0.08]" />
      <p className="font-mono text-[0.62rem] uppercase tracking-[0.2em] text-mercury-500">Status / Awaiting signal</p>
      <h3 className="mt-5 font-display text-2xl font-medium tracking-[-0.02em] text-bone">{title}</h3>
      <p className="mt-3 max-w-lg text-sm leading-relaxed text-ash">{description}</p>
      {action && <div className="mt-7">{action}</div>}
    </div>
  );
}

export function Tag({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-[2px] border border-[color:var(--line-strong)] bg-transparent px-2.5 py-1 font-mono text-[0.62rem] uppercase tracking-[0.12em] text-ash',
        className,
      )}
    >
      {children}
    </span>
  );
}
