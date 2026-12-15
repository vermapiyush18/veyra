import { ApertureMark } from '@/components/design/Aperture';
import { cn } from '@/lib/utils';

type LogoProps = {
  showWordmark?: boolean;
  className?: string;
  markClassName?: string;
  ariaLabel?: string;
  /** Plays the short one-time align / light-pass / wordmark reveal. */
  reveal?: boolean;
};

/** Standalone VEYRA Aperture symbol for compact surfaces. */
export function VeyraMark({
  className,
  reveal = false,
}: {
  className?: string;
  reveal?: boolean;
}) {
  return <ApertureMark className={cn('h-9 w-9', className)} reveal={reveal} />;
}

/**
 * The VEYRA identity system: a standalone symbol and the horizontal mark +
 * wordmark lockup. Every stroke is currentColor, so the same components render
 * correctly on void, graphite and bone surfaces without duplicate assets.
 */
export function Logo({ showWordmark = true, className, markClassName, ariaLabel, reveal = false }: LogoProps) {
  return (
    <span
      className={cn('inline-flex items-center gap-3', className)}
      role={ariaLabel ? 'img' : undefined}
      aria-label={ariaLabel}
    >
      <ApertureMark className={cn('h-8 w-8', markClassName)} reveal={reveal} />
      {showWordmark && (
        <span
          className={cn('flex items-center gap-3', reveal && 'brand-wordmark')}
          aria-hidden={ariaLabel ? true : undefined}
        >
          <span className="h-7 w-px bg-current opacity-20" aria-hidden />
          <span className="flex flex-col leading-none">
            <span className="font-display text-[1.02rem] font-medium uppercase tracking-[0.21em] text-current">
              VEYRA
            </span>
            <span className="mt-1.5 font-mono text-[0.52rem] font-medium uppercase tracking-[0.32em] text-current opacity-60">
              Studio
            </span>
          </span>
        </span>
      )}
    </span>
  );
}
