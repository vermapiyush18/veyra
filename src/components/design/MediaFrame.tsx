import Image from 'next/image';
import type { CSSProperties } from 'react';
import { cn } from '@/lib/utils';

type MediaFrameProps = {
  src: string | null | undefined;
  alt: string;
  aspect?: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
  imageClassName?: string;
  caption?: string | null;
  fallbackLabel?: string;
  style?: CSSProperties;
};

function isOptimizable(src: string): boolean {
  if (src.startsWith('/')) return true;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return false;
  try {
    return new URL(src).origin === new URL(base).origin;
  } catch {
    return false;
  }
}

export function MediaFrame({
  src,
  alt,
  aspect = '16 / 10',
  sizes = '(min-width: 1024px) 50vw, 100vw',
  priority = false,
  className,
  imageClassName,
  caption,
  fallbackLabel,
  style,
}: MediaFrameProps) {
  const optimizable = src ? isOptimizable(src) : false;
  const label = (fallbackLabel ?? alt ?? 'VEYRA').trim().charAt(0).toUpperCase() || 'V';

  return (
    <figure className={cn('m-0', className)}>
      <div
        className="relative overflow-hidden border border-[color:var(--line)] bg-graphite"
        style={{ aspectRatio: aspect, ...style }}
      >
        {src ? (
          optimizable ? (
            <Image
              src={src}
              alt={alt}
              fill
              sizes={sizes}
              priority={priority}
              className={cn('h-full w-full object-cover', imageClassName)}
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={src}
              alt={alt}
              loading={priority ? 'eager' : 'lazy'}
              decoding="async"
              className={cn('h-full w-full object-cover', imageClassName)}
            />
          )
        ) : (
          <div className="grid-noise flex h-full w-full items-center justify-center bg-obsidian" aria-hidden="true">
            <span className="font-display text-5xl text-bone/[0.12]">{label}</span>
          </div>
        )}
        <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_58%,rgba(5,6,7,0.32))]" aria-hidden="true" />
      </div>
      {caption && (
        <figcaption className="mt-3 font-mono text-[0.65rem] uppercase tracking-[0.16em] text-mercury-500">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
