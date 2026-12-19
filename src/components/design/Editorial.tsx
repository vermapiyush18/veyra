import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { MediaFrame } from '@/components/design/MediaFrame';
import { ServiceIcon } from '@/components/ui/ServiceIcon';
import { publicMediaUrl } from '@/lib/media';
import type { Project, Service } from '@/lib/types';
import { cn } from '@/lib/utils';

export function SectionLabel({
  children,
  index,
  className,
  as: Tag = 'p',
}: {
  children: ReactNode;
  index?: string;
  className?: string;
  as?: 'p' | 'span' | 'div';
}) {
  return (
    <Tag className={cn('eyebrow', className)}>
      {index && <span className="text-ember-300">{index}</span>}
      <span>{children}</span>
    </Tag>
  );
}

const HEADING_VARIANTS = {
  hero: 'font-display text-display-xl font-medium text-bone',
  display: 'font-display text-display-lg font-medium text-bone',
  section: 'font-display text-display-md font-medium text-bone',
  sub: 'font-display text-display-sm font-medium text-bone',
  editorial: 'font-serif text-display-md font-normal leading-[1.02] tracking-[-0.02em] text-bone',
} as const;

export function EditorialHeading({
  children,
  as: Tag = 'h2',
  variant = 'section',
  className,
}: {
  children: ReactNode;
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'div';
  variant?: keyof typeof HEADING_VARIANTS;
  className?: string;
}) {
  return <Tag className={cn('[text-wrap:balance]', HEADING_VARIANTS[variant], className)}>{children}</Tag>;
}

export function Rule({ className }: { className?: string }) {
  return <div className={cn('h-px w-full bg-[color:var(--line)]', className)} aria-hidden="true" />;
}

export function SectionContainer({
  children,
  className,
  as: Tag = 'div',
  label,
}: {
  children: ReactNode;
  className?: string;
  as?: 'div' | 'section' | 'article';
  label?: string;
}) {
  return (
    <Tag className={cn('shell', className)} aria-label={label}>
      {children}
    </Tag>
  );
}

type IndexRowProps = {
  index: string;
  title: string;
  meta?: string;
  description?: string | null;
  href: string;
  external?: boolean;
  className?: string;
};

export function IndexRow({ index, title, meta, description, href, external = false, className }: IndexRowProps) {
  const body = (
    <>
      <span className="font-mono text-[0.65rem] tracking-[0.16em] text-mercury-500">{index}</span>
      <span className="min-w-0">
        <span className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <span className="font-display text-xl font-medium tracking-[-0.02em] text-bone transition-colors duration-180 ease-instrument group-hover:text-ember-200 md:text-2xl">
            {title}
          </span>
          {meta && <span className="font-mono text-[0.62rem] uppercase tracking-[0.14em] text-ash">{meta}</span>}
        </span>
        {description && <span className="mt-2 block max-w-2xl text-sm leading-relaxed text-ash">{description}</span>}
      </span>
      <ArrowUpRight
        className="h-4 w-4 shrink-0 text-mercury-500 transition-[color,transform] duration-180 ease-instrument group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ember-300"
        aria-hidden="true"
      />
    </>
  );

  const classes = cn(
    'group grid grid-cols-[2.5rem_minmax(0,1fr)_1rem] items-start gap-4 border-t border-[color:var(--line)] py-6 transition-colors duration-180 ease-instrument hover:border-[color:var(--line-strong)]',
    className,
  );

  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={classes}>
        <span className="sr-only">Opens in a new tab. </span>
        {body}
      </a>
    );
  }

  return (
    <Link href={href} className={classes}>
      {body}
    </Link>
  );
}

export function ServiceIndexRow({ service, index }: { service: Service; index: number }) {
  return (
    <Link
      href={`/services/${service.slug}`}
      data-service-row=""
      className="group grid grid-cols-[2.5rem_minmax(0,1fr)_auto] items-start gap-4 border-t border-[color:var(--line)] py-7 transition-colors duration-180 ease-instrument hover:border-[color:var(--line-strong)]"
    >
      <span className="font-mono text-[0.65rem] tracking-[0.16em] text-mercury-500">
        {String(index + 1).padStart(2, '0')}
      </span>
      <span className="min-w-0">
        <span className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <span className="font-display text-xl font-medium tracking-[-0.02em] text-bone transition-colors duration-180 ease-instrument group-hover:text-ember-200 md:text-2xl">
            {service.name}
          </span>
          <span className="font-mono text-[0.62rem] uppercase tracking-[0.14em] text-ash">{service.category}</span>
        </span>
        {service.short_description && (
          <span className="mt-2 block max-w-2xl text-sm leading-relaxed text-ash">{service.short_description}</span>
        )}
      </span>
      <span className="flex items-center gap-3 text-mercury-500">
        <ServiceIcon name={service.icon} className="h-4 w-4" />
        <ArrowUpRight
          className="h-4 w-4 transition-[color,transform] duration-180 ease-instrument group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ember-300"
          aria-hidden="true"
        />
      </span>
    </Link>
  );
}

export function ProjectChapter({
  project,
  index,
  reverse = false,
}: {
  project: Project;
  index: number;
  reverse?: boolean;
}) {
  const image = publicMediaUrl(project.thumbnail || project.cover_image, 'project-covers');
  const meta = [project.category?.name, project.completed_on ? new Date(project.completed_on).getFullYear() : null]
    .filter(Boolean)
    .join(' / ');

  return (
    <article className="border-t border-[color:var(--line)] py-10 md:py-14">
      <div className={cn('grid items-start gap-8 lg:grid-cols-12 lg:gap-12', reverse && 'lg:[&>*:first-child]:order-2')}>
        <div className="lg:col-span-5">
          <div className="flex items-baseline gap-4">
            <span className="font-mono text-[0.65rem] tracking-[0.16em] text-mercury-500">
              {String(index + 1).padStart(3, '0')}
            </span>
            <span className="font-mono text-[0.62rem] uppercase tracking-[0.14em] text-ash">{meta || 'Case study'}</span>
          </div>
          <h3 className="mt-6 font-display text-3xl font-medium tracking-[-0.03em] text-bone md:text-4xl">
            <Link
              href={`/projects/${project.slug}`}
              className="link-editorial transition-colors duration-180 ease-instrument hover:text-ember-200"
            >
              {project.title}
            </Link>
          </h3>
          {project.short_description && (
            <p className="mt-5 max-w-md text-sm leading-relaxed text-ash">{project.short_description}</p>
          )}
          <Link
            href={`/projects/${project.slug}`}
            className="link-editorial mt-8 inline-flex items-center gap-2 font-mono text-[0.65rem] uppercase tracking-[0.16em] text-ash transition-colors duration-180 ease-instrument hover:text-bone"
          >
            Read the case study
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
        <Link
          href={`/projects/${project.slug}`}
          className="group block lg:col-span-7"
          aria-label={`View case study: ${project.title}`}
        >
          <MediaFrame
            src={image}
            alt={`${project.title} preview`}
            aspect={index % 2 === 0 ? '16 / 10' : '4 / 3'}
            sizes="(min-width: 1024px) 58vw, 100vw"
            fallbackLabel={project.title}
            imageClassName="transition-transform duration-[900ms] ease-instrument group-hover:scale-[1.03]"
          />
        </Link>
      </div>
    </article>
  );
}
