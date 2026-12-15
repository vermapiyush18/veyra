'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { INSTRUMENT_STATE } from './instrument-state';

const InstrumentScene = dynamic(() => import('./InstrumentScene'), { ssr: false });

function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

function InstrumentPoster() {
  const ticks = Array.from({ length: 72 }, (_, index) => index);

  return (
    <div className="instrument-poster absolute inset-0">
      <div className="instrument-glow absolute inset-[8%] rounded-full" aria-hidden />
      <svg viewBox="0 0 900 1000" className="relative h-full w-full" fill="none" aria-hidden>
        <g transform="translate(450 500)">
          <g transform="rotate(-21)">
            <ellipse cx="0" cy="0" rx="392" ry="251" stroke="currentColor" strokeWidth="0.8" opacity="0.14" />
            <ellipse cx="0" cy="0" rx="344" ry="220" stroke="currentColor" strokeWidth="0.65" opacity="0.1" />
            <ellipse cx="0" cy="0" rx="286" ry="183" stroke="currentColor" strokeWidth="0.55" opacity="0.08" />
            <ellipse
              cx="0"
              cy="0"
              rx="354"
              ry="226"
              stroke="currentColor"
              strokeWidth="9"
              strokeDasharray="34 28"
              opacity="0.09"
            />
            <ellipse
              cx="0"
              cy="0"
              rx="326"
              ry="208"
              stroke="currentColor"
              strokeWidth="5"
              strokeDasharray="20 34"
              opacity="0.07"
            />
            <ellipse
              cx="0"
              cy="0"
              rx="392"
              ry="251"
              stroke="#DD7A47"
              strokeWidth="1.6"
              strokeDasharray="610 2100"
              strokeLinecap="round"
              opacity="0.82"
            />
            <g opacity="0.34">
              {ticks.map((tick) => {
                const angle = (tick / ticks.length) * Math.PI * 2;
                const long = tick % 9 === 0;
                const inner = 398;
                const outer = long ? 416 : 408;
                return (
                  <line
                    key={tick}
                    x1={Math.cos(angle) * inner}
                    y1={Math.sin(angle) * inner * 0.64}
                    x2={Math.cos(angle) * outer}
                    y2={Math.sin(angle) * outer * 0.64}
                    stroke="currentColor"
                    strokeWidth={long ? 0.9 : 0.55}
                  />
                );
              })}
            </g>
            <circle cx="392" cy="0" r="4.2" fill="#DD7A47" />
          </g>

          <circle cx="0" cy="0" r="226" fill="#070A0D" stroke="currentColor" strokeWidth="0.8" opacity="0.94" />

          {Array.from({ length: 12 }, (_, index) => {
            const center = (index / 12) * Math.PI * 2;
            const span = ((Math.PI * 2) / 12) * 0.68;
            const inner = 158;
            const outer = 216;
            const point = (radius: number, angle: number) =>
              `${(Math.cos(angle) * radius).toFixed(2)} ${(Math.sin(angle) * radius).toFixed(2)}`;
            const d = [
              `M ${point(outer, center - span / 2)}`,
              `A ${outer} ${outer} 0 0 1 ${point(outer, center + span / 2)}`,
              `L ${point(inner, center + span / 2)}`,
              `A ${inner} ${inner} 0 0 0 ${point(inner, center - span / 2)}`,
              'Z',
            ].join(' ');
            return (
              <path
                key={index}
                d={d}
                fill="currentColor"
                fillOpacity="0.045"
                stroke="currentColor"
                strokeOpacity="0.16"
                strokeWidth="0.7"
              />
            );
          })}

          <circle cx="0" cy="0" r="216" stroke="currentColor" strokeWidth="0.8" opacity="0.24" />
          <circle cx="0" cy="0" r="176" stroke="#DD7A47" strokeWidth="0.8" opacity="0.2" />
          <circle cx="0" cy="0" r="148" stroke="currentColor" strokeWidth="0.6" opacity="0.1" />

          <g transform="scale(8.2) translate(-32 -32)">
            <path d="M18.6 13.4H25.0L31.7 44.6V50.6Z" fill="#DDE3E8" opacity="0.9" />
            <path d="M45.4 13.4H39.0L32.3 44.6V50.6Z" fill="#AEB8C1" opacity="0.76" />
          </g>

          <line x1="0" y1="-318" x2="0" y2="-248" stroke="#DD7A47" strokeWidth="1" opacity="0.72" />
          <line x1="0" y1="248" x2="0" y2="318" stroke="currentColor" strokeWidth="0.7" opacity="0.16" />
          <circle cx="0" cy="-322" r="3" fill="#DD7A47" />
        </g>

      </svg>
    </div>
  );
}

type InstrumentStageProps = {
  className?: string;
};

/**
 * The homepage's autonomous three-dimensional instrument.
 *
 * The server output is a complete technical poster, so the hero never depends
 * on JavaScript or WebGL for composition. The R3F scene is loaded only after
 * idle, only when WebGL and motion preferences allow it, and is paused whenever
 * it leaves the viewport. There is intentionally no pointer-driven camera.
 */
export function InstrumentStage({ className }: InstrumentStageProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(true);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;

    if (motion.matches || connection?.saveData || !supportsWebGL()) return;

    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(() => setEnabled(true), { timeout: 1400 })
      : window.setTimeout(() => setEnabled(true), 500);

    const onPreferenceChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setEnabled(false);
        setReady(false);
      } else if (supportsWebGL()) {
        setEnabled(true);
      }
    };
    motion.addEventListener('change', onPreferenceChange);

    return () => {
      motion.removeEventListener('change', onPreferenceChange);
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
    };
  }, []);

  useEffect(() => {
    const node = hostRef.current;
    if (!node) return;

    let intersecting = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        intersecting = Boolean(entry?.isIntersecting);
        setActive(intersecting && document.visibilityState === 'visible');
      },
      { rootMargin: '160px 0px' },
    );
    observer.observe(node);

    const onVisibilityChange = () => {
      setActive(intersecting && document.visibilityState === 'visible');
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  // Bounded inspection input. Pointer movement writes to a mutable object, so
  // the R3F scene can damp toward it without re-rendering React on every move.
  // Nothing is captured, no gestures are prevented, and reduced motion opts out.
  useEffect(() => {
    const node = hostRef.current;
    if (!node) return;

    const onMove = (event: PointerEvent) => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const rect = node.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const scale = event.pointerType === 'mouse' ? 1 : 0.5;
      INSTRUMENT_STATE.pointer.x = Math.max(
        -1,
        Math.min(1, ((event.clientX - rect.left) / rect.width - 0.5) * 2 * scale),
      );
      INSTRUMENT_STATE.pointer.y = Math.max(
        -1,
        Math.min(1, ((event.clientY - rect.top) / rect.height - 0.5) * 2 * scale),
      );
      INSTRUMENT_STATE.inspecting = true;
    };
    const onLeave = () => {
      INSTRUMENT_STATE.inspecting = false;
      INSTRUMENT_STATE.pointer.x = 0;
      INSTRUMENT_STATE.pointer.y = 0;
    };

    node.addEventListener('pointermove', onMove, { passive: true });
    node.addEventListener('pointerleave', onLeave);
    node.addEventListener('pointercancel', onLeave);
    return () => {
      node.removeEventListener('pointermove', onMove);
      node.removeEventListener('pointerleave', onLeave);
      node.removeEventListener('pointercancel', onLeave);
      onLeave();
    };
  }, []);

  return (
    <div ref={hostRef} className={cn('relative isolate overflow-hidden', className)} aria-hidden="true">
      <div
        className={cn(
          'instrument-layer absolute inset-0 transition-opacity duration-700 ease-instrument',
          ready ? 'opacity-0' : 'opacity-100',
        )}
      >
        <InstrumentPoster />
      </div>

      <div
        className={cn(
          'instrument-layer absolute inset-0 transition-opacity duration-1000 ease-instrument',
          ready ? 'opacity-100' : 'opacity-0',
        )}
      >
        {enabled && <InstrumentScene active={active} onReady={() => setReady(true)} />}
      </div>

      <div className="pointer-events-none absolute inset-0 z-10">
        <span className="absolute left-3 top-3 h-4 w-4 border-l border-t border-mercury-300/25" />
        <span className="absolute right-3 top-3 h-4 w-4 border-r border-t border-mercury-300/25" />
        <span className="absolute bottom-3 left-3 h-4 w-4 border-b border-l border-mercury-300/25" />
        <span className="absolute bottom-3 right-3 h-4 w-4 border-b border-r border-mercury-300/25" />
        <div className="absolute left-7 top-7 font-mono text-[0.52rem] uppercase tracking-[0.22em] text-mercury-500">
          Meridian / 01
        </div>
        <div className="absolute right-7 top-7 hidden font-mono text-[0.52rem] uppercase tracking-[0.22em] text-mercury-500 sm:block">
          Cursor / inspection
        </div>
        <div className="absolute bottom-7 left-7 flex items-center gap-2 font-mono text-[0.52rem] uppercase tracking-[0.2em] text-mercury-500">
          <span className="signal-dot h-1.5 w-1.5 rounded-full bg-ember-400" />
          Signal / Ember
        </div>
        <div className="absolute bottom-7 right-7 hidden font-mono text-[0.52rem] uppercase tracking-[0.2em] text-mercury-500 sm:block">
          V / 2026
        </div>
      </div>
    </div>
  );
}
