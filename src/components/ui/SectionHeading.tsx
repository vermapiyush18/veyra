import type { ReactNode } from 'react';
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
    <div className={cn('flex flex-col gap-6 md:flex-row md:items-end md:justify-between', align === 'center' && 'md:flex-col md:items-center md:text-center', className)}>
      <div className={cn('max-w-3xl', align === 'center' && 'mx-auto')}>
        {eyebrow && <p className="eyebrow mb-5">{eyebrow}</p>}
        <h2 className="font-display text-display-md font-medium text-white">{title}</h2>
        {description && <p className="mt-5 max-w-2xl text-base leading-relaxed text-chrome-400">{description}</p>}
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
    <section className="relative overflow-hidden border-b border-white/[0.06] pb-16 pt-36 md:pb-24 md:pt-48">
      <div className="pointer-events-none absolute -left-40 top-0 h-[420px] w-[420px] rounded-full bg-electric-500/[0.07] blur-[120px]" />
      <div className="pointer-events-none absolute -right-32 top-10 h-[360px] w-[360px] rounded-full bg-violet-500/[0.07] blur-[120px]" />
      <div className="shell relative">
        <p className="eyebrow mb-7">{eyebrow}</p>
        <h1 className="max-w-5xl font-display text-display-lg font-medium text-white">{title}</h1>
        {description && <p className="mt-7 max-w-2xl text-lg leading-relaxed text-chrome-400">{description}</p>}
        {children}
      </div>
    </section>
  );
}

export function EmptyState({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return (
    <div className="surface-card flex min-h-[280px] flex-col items-center justify-center p-10 text-center">
      <div className="mb-6 h-px w-14 bg-gradient-to-r from-transparent via-electric-400 to-transparent" />
      <h3 className="font-display text-xl text-white">{title}</h3>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-chrome-400">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function Tag({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn('inline-flex rounded-full border border-white/10 bg-white/[0.035] px-3 py-1 text-[0.7rem] tracking-wide text-chrome-300', className)}>
      {children}
    </span>
  );
}
