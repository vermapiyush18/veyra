import { cn } from '@/lib/utils';

type ApertureMarkProps = {
  className?: string;
  signal?: boolean;
  title?: string;
};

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
      <defs>
        <linearGradient id="veyra-aperture-metal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#EDE8DF" />
          <stop offset="38%" stopColor="#B6BFC8" />
          <stop offset="64%" stopColor="#7E8995" />
          <stop offset="100%" stopColor="#E8EDF2" />
        </linearGradient>
      </defs>
      <g transform="rotate(-22 32 32)" fill="none" stroke="url(#veyra-aperture-metal)">
        <ellipse cx="32" cy="32" rx="26" ry="14.5" strokeWidth="1.4" />
        <ellipse cx="32" cy="32" rx="21" ry="11.5" strokeWidth="0.8" opacity="0.55" />
        <ellipse cx="32" cy="32" rx="15.5" ry="8.5" strokeWidth="0.6" opacity="0.3" />
        <path
          d="M32 17.5v5.6M46.6 24.4l-4.6 2.9M17.4 24.4l4.6 2.9M46.6 39.6l-4.6-2.9M17.4 39.6l4.6-2.9M32 46.5v-5.6"
          strokeWidth="0.9"
          opacity="0.38"
          strokeLinecap="round"
        />
      </g>
      <path
        d="M22.2 25.6 32 44.4l9.8-18.8"
        fill="none"
        stroke="#EDE8DF"
        strokeWidth="2.2"
        strokeLinecap="square"
      />
      {signal && <circle cx="32" cy="32" r="1.5" fill="#DD7A47" />}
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
      <defs>
        <linearGradient id="veyra-signal-arc" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#E8EDF2" stopOpacity="0" />
          <stop offset="42%" stopColor="#E8EDF2" stopOpacity="0.7" />
          <stop offset="78%" stopColor="#DD7A47" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#DD7A47" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g transform="rotate(-24 120 120)" fill="none">
        <ellipse cx="120" cy="120" rx="104" ry="58" stroke="rgba(237,232,223,0.13)" strokeWidth="1" />
        <ellipse cx="120" cy="120" rx="92" ry="51" stroke="rgba(237,232,223,0.07)" strokeWidth="1" />
        <ellipse
          cx="120"
          cy="120"
          rx="98"
          ry="54.5"
          stroke="url(#veyra-signal-arc)"
          strokeWidth={active ? 1.8 : 1.2}
          strokeDasharray="118 500"
          strokeLinecap="round"
          className="transition-opacity duration-700 ease-instrument"
          opacity={active ? 1 : 0.6}
        />
        <circle cx="216" cy="120" r={active ? 3.2 : 2.2} fill="#DD7A47" />
      </g>
      <circle cx="120" cy="120" r="1.4" fill="rgba(237,232,223,0.5)" />
    </svg>
  );
}

export function ApertureField({ className, muted = false }: { className?: string; muted?: boolean }) {
  return (
    <div className={cn('pointer-events-none', className)} aria-hidden="true">
      <svg viewBox="0 0 900 900" className="h-full w-full" fill="none">
        <defs>
          <linearGradient id="veyra-field-line" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#EDE8DF" stopOpacity="0.28" />
            <stop offset="52%" stopColor="#7E8995" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#DD7A47" stopOpacity="0.34" />
          </linearGradient>
          <radialGradient id="veyra-field-fade" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#DD7A47" stopOpacity="0.06" />
            <stop offset="58%" stopColor="#050607" stopOpacity="0" />
            <stop offset="100%" stopColor="#050607" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="450" cy="450" r="448" fill="url(#veyra-field-fade)" />
        <g transform="rotate(-24 450 450)">
          {[420, 376, 332, 288, 244].map((rx, index) => (
            <ellipse
              key={rx}
              cx="450"
              cy="450"
              rx={rx}
              ry={rx * 0.56}
              stroke="url(#veyra-field-line)"
              strokeWidth={index === 0 ? 1.4 : 0.7}
              opacity={muted ? 0.34 - index * 0.04 : 0.7 - index * 0.1}
            />
          ))}
          <line x1="450" y1="50" x2="450" y2="850" stroke="rgba(237,232,223,0.08)" strokeWidth="0.8" />
          <line x1="50" y1="450" x2="850" y2="450" stroke="rgba(237,232,223,0.08)" strokeWidth="0.8" />
          <circle cx="870" cy="450" r="4" fill="#DD7A47" opacity={muted ? 0.5 : 1} />
        </g>
      </svg>
    </div>
  );
}
