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

export function Logo({ showWordmark = true, className, markClassName, ariaLabel }: LogoProps) {
  return (
    <span
      className={cn('inline-flex items-center gap-3', className)}
      role={ariaLabel ? 'img' : undefined}
      aria-label={ariaLabel}
    >
      <ApertureMark className={cn('h-8 w-8', markClassName)} />
      {showWordmark && (
        <span className="flex flex-col leading-none" aria-hidden={ariaLabel ? true : undefined}>
          <span className="font-display text-[0.92rem] font-medium tracking-[0.3em] text-bone">VEYRA</span>
          <span className="mt-1.5 font-mono text-[0.48rem] font-medium uppercase tracking-[0.42em] text-mercury-500">
            Studio
          </span>
        </span>
      )}
    </span>
  );
}
