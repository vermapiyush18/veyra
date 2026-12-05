'use client';

import { useId } from 'react';
import { cn } from '@/lib/utils';

type LogoProps = {
  showWordmark?: boolean;
  className?: string;
  markClassName?: string;
  animated?: boolean;
  ariaLabel?: string;
};

export function VeyraMark({ className, animated = true }: { className?: string; animated?: boolean }) {
  const rawId = useId();
  const id = rawId.replace(/:/g, '');
  const chromeId = `chrome-${id}`;
  const edgeId = `edge-${id}`;
  const glowId = `glow-${id}`;

  return (
    <svg
      viewBox="0 0 64 64"
      className={cn('h-9 w-9 shrink-0', className)}
      role="img"
      aria-label="VEYRA monogram"
    >
      <defs>
        <linearGradient id={chromeId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="24%" stopColor="#cbd7e7" />
          <stop offset="48%" stopColor="#6f8198" />
          <stop offset="66%" stopColor="#eef4ff" />
          <stop offset="100%" stopColor="#8092aa" />
        </linearGradient>
        <linearGradient id={edgeId} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#7650f5" />
          <stop offset="52%" stopColor="#4da3ff" />
          <stop offset="100%" stopColor="#dbe3ee" />
        </linearGradient>
        <linearGradient id={glowId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#4da3ff" stopOpacity="0" />
          <stop offset="50%" stopColor="#8fc4ff" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#9b7bff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M8 11 29.7 53h8.1L59 11H47.6L33.8 41.5 20.2 11H8Z" fill={`url(#${chromeId})`} />
      <path d="M8 11 29.7 53h8.1L59 11h-4.2L34 45.7 19.4 11H8Z" fill={`url(#${edgeId})`} opacity="0.55" />
      <path
        d="M25.6 11 33.8 29.4 42.3 11h-5.2l-3.3 7.3L30.7 11h-5.1Z"
        fill={`url(#${glowId})`}
        className={animated ? 'logo-sheen' : undefined}
      />
      <path d="M8 11 29.7 53h4.1L13.1 11H8Z" fill="#ffffff" opacity="0.16" />
    </svg>
  );
}

export function Logo({ showWordmark = true, className, markClassName, animated = true, ariaLabel }: LogoProps) {
  return (
    <span className={cn('inline-flex items-center gap-3', className)} aria-label={ariaLabel ?? 'VEYRA STUDIO'}>
      <VeyraMark className={markClassName} animated={animated} />
      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-[1.02rem] font-semibold tracking-[0.28em] text-chrome-100">VEYRA</span>
          <span className="mt-1 text-[0.51rem] font-medium tracking-[0.46em] text-chrome-400">STUDIO</span>
        </span>
      )}
    </span>
  );
}
