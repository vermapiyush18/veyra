'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

const STEPS = [
  {
    number: '01',
    title: 'Discovery',
    description: 'We start with the audience, the constraints and the decision the work has to support.',
  },
  {
    number: '02',
    title: 'Strategy',
    description: 'The brief becomes a clear scope, a small set of priorities and a shared direction.',
  },
  {
    number: '03',
    title: 'Design',
    description: 'Structure, interaction and visual language are shaped around the real problem.',
  },
  {
    number: '04',
    title: 'Engineering',
    description: 'We build accessible, fast and maintainable systems that hold together in production.',
  },
  {
    number: '05',
    title: 'Delivery',
    description: 'We test, refine, ship carefully and leave the system documented and ready to evolve.',
  },
] as const;

/**
 * Six-stage engineering sequence. A single structural rail connects the stages
 * and advances with ordinary page scroll. Nothing is pinned or hijacked; with
 * reduced motion the finished sequence is shown immediately.
 */
export function ProcessSequence() {
  const host = useRef<HTMLDivElement>(null);
  // The media query is only known in the browser. Reading it during render
  // makes the server produce 0% while a reduced-motion client produces 100%,
  // which is a hydration mismatch. Start deterministically, then settle after
  // mount from matchMedia.
  const [reduced, setReduced] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(query.matches);
    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (reduced) {
      setProgress(1);
      return;
    }

    let frame = 0;
    const update = () => {
      const node = host.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      const viewport = window.innerHeight || 1;
      const next = (viewport * 0.72 - rect.top) / Math.max(rect.height, 1);
      setProgress(Math.min(1, Math.max(0, next)));
    };
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        update();
      });
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [reduced]);

  const fill = reduced ? 100 : Math.round(progress * 100);

  return (
    <div ref={host} className="relative">
      <div className="pointer-events-none absolute inset-x-0 top-[13px] hidden h-px bg-[color:var(--line)] lg:block" aria-hidden>
        <div className="h-px bg-ember-400 transition-[width] duration-300 ease-instrument" style={{ width: `${fill}%` }} />
      </div>
      <div className="pointer-events-none absolute bottom-2 left-[11px] top-[13px] w-px bg-[color:var(--line)] lg:hidden" aria-hidden>
        <div className="w-px bg-ember-400 transition-[height] duration-300 ease-instrument" style={{ height: `${fill}%` }} />
      </div>

      <ol className="relative grid gap-10 sm:grid-cols-2 lg:grid-cols-5 lg:gap-6">
        {STEPS.map((step, index) => {
          const active = index === 0 || (index + 1) / STEPS.length <= progress + 0.12;
          return (
            <li key={step.number} className="relative pl-10 lg:pl-0">
              <span
                className={cn(
                  'absolute left-0 top-[7px] flex h-3 w-3 items-center justify-center border transition-colors duration-300 ease-instrument lg:static lg:mb-8',
                  active ? 'border-ember-400' : 'border-[color:var(--line-strong)]',
                )}
                aria-hidden
              >
                <span
                  className={cn(
                    'block h-1.5 w-1.5 rotate-45 transition-[background-color,transform] duration-300 ease-instrument',
                    active ? 'scale-100 bg-ember-400' : 'scale-75 bg-transparent',
                  )}
                />
              </span>
              <p
                className={cn(
                  'font-mono text-[0.72rem] tracking-[0.18em] transition-colors duration-300',
                  active ? 'text-ember-300' : 'text-mercury-500',
                )}
              >
                {step.number}
              </p>
              <h3 className="mt-4 font-display text-2xl font-medium tracking-[-0.03em] text-bone md:text-3xl">
                {step.title}
              </h3>
              <p className="mt-3 max-w-[16rem] text-sm leading-relaxed text-ash">{step.description}</p>
              <span
                className={cn(
                  'mt-6 block h-px w-8 transition-[width,background-color] duration-300 ease-instrument',
                  active ? 'w-14 bg-ember-400/70' : 'bg-[color:var(--line)]',
                )}
                aria-hidden
              />
            </li>
          );
        })}
      </ol>
    </div>
  );
}
