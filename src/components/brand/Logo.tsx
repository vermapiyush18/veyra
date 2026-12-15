import { ApertureMark } from '@/components/design/Aperture';
import { cn } from '@/lib/utils';

type LogoProps = {
  showWordmark?: boolean;
  className?: string;
  markClassName?: string;
  ariaLabel?: string;
};

export function VeyraMark({ className }: { className?: string }) {
  return <ApertureMark className={cn('h-9 w-9', className)} />;
}

/**
 * Logo system: compact mark (favicon/nav) + mark & wordmark lockup. All ink is
 * currentColor, so the same asset is legible on obsidian and bone surfaces by
 * setting the parent text colour.
 */
export function Logo({ showWordmark = true, className, markClassName, ariaLabel }: LogoProps) {
  return (
    <span
      className={cn('inline-flex items-center gap-3', className)}
      role={ariaLabel ? 'img' : undefined}
      aria-label={ariaLabel}
    >
      <ApertureMark className={cn('h-8 w-8', markClassName)} />
      {showWordmark && (
        <span className="flex items-center gap-3" aria-hidden={ariaLabel ? true : undefined}>
          <span className="h-7 w-px bg-current opacity-20" />
          <span className="flex flex-col leading-none">
            <span className="font-display text-[1rem] font-medium tracking-[0.24em] text-current">VEYRA</span>
            <span className="mt-1.5 font-mono text-[0.58rem] font-medium uppercase tracking-[0.26em] text-current opacity-60">
              Studio
            </span>
          </span>
        </span>
      )}
    </span>
  );
}
