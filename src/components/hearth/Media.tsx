import Image from 'next/image';
import type { CSSProperties } from 'react';
import { cn } from '@/lib/utils';

type MediaProps = {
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

/** Hearth media frame: rounded 14px surface, inset line, caption below. */
export function Media({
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
}: MediaProps) {
  const optimizable = src ? isOptimizable(src) : false;
  const label = (fallbackLabel ?? alt ?? 'VEYRA').trim().charAt(0).toUpperCase() || 'V';

  return (
    <figure className={cn('m-0', className)}>
      <div className="h-media" style={{ aspectRatio: aspect, ...style }}>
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
          <div className="h-grain flex h-full w-full items-center justify-center bg-hearth-deep" aria-hidden="true">
            <span className="font-hearth-display text-5xl text-hearth-ink/10">{label}</span>
          </div>
        )}
        <span className="h-media-tint" aria-hidden="true" />
      </div>
      {caption && <figcaption className="mt-3 text-[0.8rem] text-hearth-muted">{caption}</figcaption>}
    </figure>
  );
}
