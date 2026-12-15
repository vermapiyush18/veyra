'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Service } from '@/lib/types';

const GROUPS = [
  {
    title: 'Digital Experiences',
    slugs: ['website-development', 'web-application-development', 'ui-ux-design', 'ecommerce-development'],
    module: 'experience' as const,
  },
  {
    title: 'Intelligent Systems',
    slugs: ['ai-machine-learning', 'automation-business-tools'],
    module: 'intelligence' as const,
  },
  {
    title: 'Application Engineering',
    slugs: ['mobile-app-development'],
    module: 'application' as const,
  },
  {
    title: 'Brand & Creative',
    slugs: ['branding-logo-design'],
    module: 'brand' as const,
  },
];

type ModuleKind = (typeof GROUPS)[number]['module'];

function CapabilityModule({ kind }: { kind: ModuleKind }) {
  if (kind === 'intelligence') {
    return (
      <svg viewBox="0 0 480 360" className="h-full w-full" fill="none" aria-hidden>
        <g stroke="currentColor" strokeWidth="0.7" opacity="0.22">
          {[0, 1, 2, 3].map((row) =>
            [0, 1, 2, 3, 4].map((column) => (
              <line
                key={`${row}-${column}`}
                x1={72 + column * 84}
                y1={54 + row * 84}
                x2={156 + column * 84}
                y2={138 + row * 84}
              />
            )),
          )}
        </g>
        <g stroke="currentColor" strokeWidth="1" opacity="0.4">
          <path d="M72 54H240V138H156V222H324V306" />
          <path d="M240 138H408M156 222H72" />
        </g>
        {[
          [72, 54],
          [240, 138],
          [156, 222],
          [324, 222],
          [408, 138],
        ].map(([x, y], index) => (
          <circle key={index} cx={x} cy={y} r={index === 2 ? 5 : 3} fill="currentColor" opacity={index === 2 ? 0.9 : 0.5} />
        ))}
        <circle cx="156" cy="222" r="11" stroke="#DD7A47" strokeWidth="1" />
      </svg>
    );
  }

  if (kind === 'application') {
    return (
      <svg viewBox="0 0 480 360" className="h-full w-full" fill="none" aria-hidden>
        <rect x="142" y="34" width="196" height="292" rx="4" stroke="currentColor" strokeWidth="1" opacity="0.42" />
        <rect x="158" y="50" width="164" height="260" rx="2" stroke="currentColor" strokeWidth="0.7" opacity="0.22" />
        <rect x="196" y="66" width="88" height="6" rx="1" fill="currentColor" opacity="0.3" />
        <rect x="196" y="86" width="128" height="58" stroke="currentColor" strokeWidth="0.7" opacity="0.28" />
        <g stroke="#DD7A47" strokeWidth="1" opacity="0.8">
          <path d="M198 176H310" />
          <path d="M198 192H276" />
        </g>
        <circle cx="240" cy="306" r="4" stroke="currentColor" strokeWidth="1" opacity="0.4" />
      </svg>
    );
  }

  if (kind === 'brand') {
    return (
      <svg viewBox="0 0 480 360" className="h-full w-full" fill="none" aria-hidden>
        <g transform="translate(168 76) scale(3.4)">
          <path d="M11 13H23.5L31.5 48L32 55H29L11 13Z" fill="currentColor" opacity="0.85" />
          <path
            d="M53 10H40.5L32.5 48L32 55H35L53 10ZM41 10.6H45L43.3 16.6H39.3L41 10.6Z"
            fill="currentColor"
            fillRule="evenodd"
            opacity="0.7"
          />
          <path d="M44.5 6.6A25.5 18.5 0 0 1 57.4 26.6" stroke="currentColor" strokeWidth="0.8" opacity="0.5" />
          <circle cx="57.4" cy="26.6" r="2" fill="#DD7A47" />
        </g>
        <path d="M56 284H424" stroke="currentColor" strokeWidth="0.7" opacity="0.2" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 480 360" className="h-full w-full" fill="none" aria-hidden>
      <g stroke="currentColor" strokeWidth="1" opacity="0.34">
        <rect x="72" y="58" width="336" height="244" />
        <rect x="106" y="88" width="268" height="184" opacity="0.6" />
        <path d="M72 138H408M72 222H408" opacity="0.35" />
      </g>
      <g transform="translate(240 180)" stroke="currentColor" strokeWidth="1" opacity="0.5">
        <ellipse rx="138" ry="74" transform="rotate(-20)" />
        <ellipse rx="104" ry="56" transform="rotate(-20)" opacity="0.5" />
        <circle cx="132" cy="-45" r="4" fill="#DD7A47" stroke="none" />
      </g>
      <g fill="currentColor" opacity="0.35">
        <rect x="88" y="74" width="34" height="3" />
        <rect x="358" y="283" width="34" height="3" />
      </g>
    </svg>
  );
}

export function CapabilityExplorer({ services }: { services: Service[] }) {
  const [activeId, setActiveId] = useState<string>(services[0]?.id ?? '');

  const groups = GROUPS.map((group) => ({
    ...group,
    items: services.filter((service) => group.slugs.includes(service.slug)),
  })).filter((group) => group.items.length > 0);

  const claimed = new Set(groups.flatMap((group) => group.items.map((service) => service.id)));
  const rest = services.filter((service) => !claimed.has(service.id));
  if (rest.length) {
    groups.push({ title: 'Further Capabilities', slugs: [], module: 'experience', items: rest });
  }

  const activeIndex = Math.max(
    0,
    services.findIndex((service) => service.id === activeId),
  );
  const active = services[activeIndex];
  const activeGroup = groups.find((group) => group.items.some((service) => service.id === activeId));

  if (!services.length) return null;

  return (
    <div className="grid gap-12 lg:grid-cols-[0.86fr_1.14fr] lg:gap-16">
      <div className="lg:sticky lg:top-28 lg:self-start">
        <div
          key={activeId}
          className="capability-fade relative aspect-[5/4] overflow-hidden border border-[color:var(--line)] bg-obsidian"
        >
          <div className="pointer-events-none absolute inset-0 grid-noise opacity-60" aria-hidden />
          <div className="absolute inset-x-8 top-8 text-mercury-300/70">
            <CapabilityModule kind={activeGroup?.module ?? 'experience'} />
          </div>
          <div className="absolute inset-x-0 bottom-0 bg-[linear-gradient(180deg,transparent,rgba(11,13,16,0.96)_46%)] px-6 pb-6 pt-16">
            <p className="font-mono text-[0.56rem] uppercase tracking-[0.2em] text-ember-300">
              Capability / {String(activeIndex + 1).padStart(2, '0')}
            </p>
            <h3 className="mt-3 font-display text-2xl font-medium tracking-[-0.03em] text-bone md:text-3xl">
              {active?.name}
            </h3>
            {active?.short_description && (
              <p className="mt-3 max-w-md text-sm leading-relaxed text-ash" aria-live="polite">
                {active.short_description}
              </p>
            )}
            {active && (
              <Link
                href={`/services/${active.slug}`}
                className="link-editorial mt-5 inline-flex items-center gap-2 font-mono text-[0.62rem] uppercase tracking-[0.16em] text-bone transition-colors duration-180 hover:text-ember-200"
              >
                View service <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            )}
          </div>
        </div>
      </div>

      <div>
        {groups.map((group) => (
          <div key={group.title} className="mb-10 last:mb-0">
            <div className="mb-4 flex items-center justify-between border-b border-[color:var(--line)] pb-3">
              <p className="font-mono text-[0.6rem] uppercase tracking-[0.2em] text-mercury-500">{group.title}</p>
              <span className="font-mono text-[0.58rem] text-mercury-500">
                {String(group.items.length).padStart(2, '0')}
              </span>
            </div>
            <ul>
              {group.items.map((service) => {
                const index = services.findIndex((item) => item.id === service.id);
                const selected = service.id === activeId;
                return (
                  <li key={service.id}>
                    <Link
                      href={`/services/${service.slug}`}
                      onFocus={() => setActiveId(service.id)}
                      onPointerEnter={() => setActiveId(service.id)}
                      className={cn(
                        'group grid grid-cols-[2.6rem_minmax(0,1fr)_auto] items-baseline gap-4 border-b border-[color:var(--line)] py-5 transition-colors duration-180 ease-instrument',
                        selected ? 'border-[color:var(--line-strong)]' : 'hover:border-[color:var(--line-strong)]',
                      )}
                    >
                      <span
                        className={cn(
                          'font-mono text-[0.62rem] tracking-[0.16em]',
                          selected ? 'text-ember-300' : 'text-mercury-500',
                        )}
                      >
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span>
                        <span
                          className={cn(
                            'block font-display text-xl font-medium tracking-[-0.02em] transition-colors duration-180 ease-instrument md:text-2xl',
                            selected ? 'text-ember-100' : 'text-bone group-hover:text-ember-200',
                          )}
                        >
                          {service.name}
                        </span>
                        {service.short_description && (
                          <span className="mt-2 block max-w-xl text-sm leading-relaxed text-ash">
                            {service.short_description}
                          </span>
                        )}
                      </span>
                      <ArrowUpRight
                        className={cn(
                          'h-4 w-4 shrink-0 self-start transition-[color,transform] duration-180 ease-instrument group-hover:-translate-y-0.5 group-hover:translate-x-0.5',
                          selected ? 'text-ember-300' : 'text-mercury-500',
                        )}
                        aria-hidden
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
