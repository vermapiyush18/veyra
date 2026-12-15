import { cn } from '@/lib/utils';

/**
 * THE VEYRA SIGIL — a solid engineered mass with a V-shaped aperture cut
 * through it. The identity is the negative space: two interlocking planes
 * around a precise void, a diamond locator and a single ember signal. There is
 * no enclosing circle, shield or polygon — the silhouette is the brand.
 */
export type SigilLayer = 'frame' | 'blades' | 'core' | 'all';

// Outer chevron mass minus the inner V channel and the diamond locator.
const MASS =
  'M8 10H23L32 42L41 10H56L34 56H30L8 10ZM24 10H29L32 29L35 10H40L32 45ZM32 48L33.4 50L32 52L30.6 50Z';
const SEAM_LEFT = 'M29 10L32 29L32 45';
const SEAM_RIGHT = 'M35 10L32 29L32 45';
const SIGNAL = 'M41 10H49';

function Signal({ reveal }: { reveal: boolean }) {
  return (
    <g className={reveal ? 'sigil-frame brand-reveal' : undefined} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
      <path d={SIGNAL} opacity="0.72" />
      <circle cx="49" cy="10" r="1.8" fill="#DD7A47" stroke="none" />
    </g>
  );
}

function Blades({ reveal }: { reveal: boolean }) {
  return (
    <g className={reveal ? 'sigil-blade-left brand-reveal' : undefined}>
      <path d={MASS} fill="currentColor" fillRule="evenodd" />
    </g>
  );
}

function Core({ reveal }: { reveal: boolean }) {
  return (
    <g className={reveal ? 'sigil-core brand-reveal' : undefined}>
      <g fill="none" stroke="currentColor" strokeWidth="0.7" opacity="0.38">
        <path d={SEAM_LEFT} />
        <path d={SEAM_RIGHT} />
      </g>
      <circle cx="32" cy="29" r="1.1" fill="#DD7A47" />
    </g>
  );
}

export function VeyraSigil({
  className,
  signal = true,
  title,
  reveal = false,
  layer = 'all',
}: {
  className?: string;
  signal?: boolean;
  title?: string;
  reveal?: boolean;
  layer?: SigilLayer;
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={cn('h-9 w-9 shrink-0', className)}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {(layer === 'all' || layer === 'frame') && signal && <Signal reveal={reveal} />}
      {(layer === 'all' || layer === 'blades') && <Blades reveal={reveal} />}
      {(layer === 'all' || layer === 'core') && <Core reveal={reveal} />}
    </svg>
  );
}

/** Dimensional assembly: the aperture mass, its seams and the light event. */
export function SigilAssembly({ className }: { className?: string }) {
  return (
    <div className={cn('sigil-assembly relative aspect-square w-full', className)} aria-hidden="true">
      <div className="sigil-plane sigil-plane-blades">
        <VeyraSigil layer="blades" />
      </div>
      <div className="sigil-plane sigil-plane-core">
        <VeyraSigil layer="core" />
      </div>
      <div className="sigil-plane sigil-plane-frame">
        <VeyraSigil layer="frame" />
      </div>
      <div className="sigil-lightpass" />
    </div>
  );
}
