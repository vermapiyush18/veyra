import Link from 'next/link';
import { cn } from '@/lib/utils';

/** The VEYRA aperture mark drawn in Hearth ink with a clay signal dot. */
export function HearthMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cn('h-8 w-8 shrink-0 text-hearth-ink', className)} aria-hidden="true" focusable="false">
      <path
        d="M8 10H23L32 42L41 10H56L34 56H30L8 10ZM24 10H29L32 29L35 10H40L32 45ZM32 48L33.4 50L32 52L30.6 50Z"
        fill="currentColor"
        fillRule="evenodd"
      />
      <circle cx="32" cy="29" r="1.5" fill="var(--h-clay)" />
      <circle cx="49" cy="10" r="2.1" fill="var(--h-clay)" />
    </svg>
  );
}

export function HearthLogo({
  studioName,
  customLogo,
  className,
  onClick,
}: {
  studioName: string;
  customLogo?: string | null;
  className?: string;
  onClick?: () => void;
}) {
  if (customLogo) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={customLogo}
        alt={studioName}
        className={cn('h-8 max-w-[170px] object-contain object-left', className)}
      />
    );
  }

  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <HearthMark />
      <span className="flex flex-col leading-none">
        <span className="font-hearth-display text-[0.86rem] font-medium uppercase leading-none tracking-[0.32em] text-hearth-ink">Veyra</span>
        <span className="mt-1 font-hearth-mono text-[0.54rem] uppercase leading-none tracking-[0.22em] text-hearth-muted">Studio</span>
      </span>
    </span>
  );
}

export function HearthLogoLink({
  studioName,
  customLogo,
  onClick,
  className,
}: {
  studioName: string;
  customLogo?: string | null;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <Link
      href="/welcome"
      aria-label={`${studioName} home`}
      onClick={onClick}
      className={cn('inline-flex shrink-0 items-center', className)}
    >
      <HearthLogo studioName={studioName} customLogo={customLogo} />
    </Link>
  );
}
