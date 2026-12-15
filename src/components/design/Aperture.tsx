import { cn } from '@/lib/utils';

type ApertureMarkProps = {
  className?: string;
  signal?: boolean;
  title?: string;
};

/**
 * The VEYRA monogram: an architectural V held inside a broken elliptical
 * aperture. The V is built from two folded planes that meet on a hairline seam,
 * and the outer ring opens at the signal side for the single ember marker.
 * Everything is drawn with currentColor so the mark works on dark and light
 * surfaces, and no gradient IDs are emitted (safe to repeat any number of times
 * per document). The favicon (`/icon.svg`) is the same geometry with bolder
 * strokes for 16px rendering.
 */
export function ApertureMark({ className, signal = true, title }: ApertureMarkProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={cn('h-9 w-9 shrink-0', className)}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {/* Aperture: one instrument ring, open on the signal side */}
      <g transform="rotate(-18 32 32)" fill="none" stroke="currentColor">
        <path
          d="M53.84 39.88 A27 13.4 0 1 1 58.90 32.94"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.88"
        />
        {signal && <circle cx="57.58" cy="28.52" r="1.8" fill="#DD7A47" stroke="none" />}
      </g>

      {/* The V: two folded planes, a hairline seam, a sharp architectural foot */}
      <path d="M18.6 13.4H25.0L31.7 44.6V50.6Z" fill="currentColor" />
      <path d="M45.4 13.4H39.0L32.3 44.6V50.6Z" fill="currentColor" opacity="0.9" />
    </svg>
  );
}

type SignalRingProps = {
  className?: string;
  active?: boolean;
  label?: string;
};

export function SignalRing({ className, active = false, label }: SignalRingProps) {
  return (
    <svg
      viewBox="0 0 240 240"
      className={cn('h-full w-full', className)}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      <g transform="rotate(-24 120 120)" fill="none">
        <ellipse cx="120" cy="120" rx="104" ry="58" stroke="currentColor" strokeWidth="1" opacity="0.13" />
        <ellipse cx="120" cy="120" rx="92" ry="51" stroke="currentColor" strokeWidth="1" opacity="0.07" />
        <ellipse
          cx="120"
          cy="120"
          rx="98"
          ry="54.5"
          stroke={active ? '#DD7A47' : 'currentColor'}
          strokeWidth={active ? 1.8 : 1.2}
          strokeDasharray="118 500"
          strokeLinecap="round"
          className="transition-opacity duration-700 ease-instrument"
          opacity={active ? 1 : 0.55}
        />
        <circle cx="216" cy="120" r={active ? 3.2 : 2.2} fill="#DD7A47" />
      </g>
      <circle cx="120" cy="120" r="1.4" fill="currentColor" opacity="0.5" />
    </svg>
  );
}

export function ApertureField({ className, muted = false }: { className?: string; muted?: boolean }) {
  return (
    <div className={cn('pointer-events-none', className)} aria-hidden="true">
      <svg viewBox="0 0 900 900" className="h-full w-full" fill="none">
        <circle cx="450" cy="450" r="448" fill="#DD7A47" opacity="0.02" />
        <g transform="rotate(-24 450 450)">
          {[420, 376, 332, 288, 244].map((rx, index) => (
            <ellipse
              key={rx}
              cx="450"
              cy="450"
              rx={rx}
              ry={rx * 0.56}
              stroke="currentColor"
              strokeWidth={index === 0 ? 1.4 : 0.7}
              opacity={muted ? 0.24 - index * 0.03 : 0.44 - index * 0.06}
            />
          ))}
          <line x1="450" y1="50" x2="450" y2="850" stroke="currentColor" strokeWidth="0.8" opacity="0.08" />
          <line x1="50" y1="450" x2="850" y2="450" stroke="currentColor" strokeWidth="0.8" opacity="0.08" />
          <circle cx="870" cy="450" r="4" fill="#DD7A47" opacity={muted ? 0.5 : 1} />
        </g>
      </svg>
    </div>
  );
}
