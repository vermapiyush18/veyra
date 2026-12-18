import { cn } from '@/lib/utils';
import { VeyraSigil } from '@/components/brand/VeyraSigil';

type ApertureMarkProps = {
  className?: string;
  signal?: boolean;
  title?: string;
  reveal?: boolean;
};

/**
 * Public alias for the VEYRA Sigil. Keeping this export means every existing
 * consumer (header, welcome, page veil, section headings) inherits the new
 * identity without duplicated geometry.
 */
export function ApertureMark({ className, signal = true, title, reveal = false }: ApertureMarkProps) {
  return <VeyraSigil className={className} signal={signal} title={title} reveal={reveal} />;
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
          stroke={active ? '#20B89A' : 'currentColor'}
          strokeWidth={active ? 1.8 : 1.2}
          strokeDasharray="118 500"
          strokeLinecap="round"
          className="transition-opacity duration-700 ease-instrument"
          opacity={active ? 1 : 0.55}
        />
        <circle cx="216" cy="120" r={active ? 3.2 : 2.2} fill="#20B89A" />
      </g>
      <circle cx="120" cy="120" r="1.4" fill="currentColor" opacity="0.5" />
    </svg>
  );
}

export function ApertureField({ className, muted = false }: { className?: string; muted?: boolean }) {
  return (
    <div className={cn('pointer-events-none', className)} aria-hidden="true">
      <svg viewBox="0 0 900 900" className="h-full w-full" fill="none">
        <circle cx="450" cy="450" r="448" fill="#20B89A" opacity="0.02" />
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
          <circle cx="870" cy="450" r="4" fill="#20B89A" opacity={muted ? 0.5 : 1} />
        </g>
      </svg>
    </div>
  );
}
