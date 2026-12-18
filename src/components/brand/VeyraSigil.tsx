import { cn } from '@/lib/utils';
import {
  ENGINE_CHANNEL_RAIL,
  ENGINE_GROOVES,
  ENGINE_MARK_VIEWBOX,
  ENGINE_PATHS,
  type MarkPoint,
} from './engineMark';

/**
 * THE ENGINE MARK — lightweight vector identity.
 *
 * Two beveled blades interlock into a V around a tapered negative-space
 * channel and a small faceted emerald core. It is the same construction as the
 * WebGL sculpture in `components/welcome/EngineSculpture` and `OriginPoster`.
 *
 * `reveal` plays the short one-time assembly (blades align, channel opens,
 * core ignites) used in headers and lockups. The finished state is the default
 * and the only state under reduced motion.
 */
export type SigilLayer = 'all' | 'blades' | 'core' | 'channel';

const line = ([a, b]: readonly [MarkPoint, MarkPoint]) =>
  `M${a[0]} ${a[1]} L${b[0]} ${b[1]}`;

function Defs() {
  return (
    <defs>
      {/* Champagne alloy — left blade face */}
      <linearGradient id="veyra-engine-champagne" x1="6" y1="8.5" x2="34" y2="59" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#FFF9EC" />
        <stop offset="0.22" stopColor="#EFE2C5" />
        <stop offset="0.52" stopColor="#D6C6A3" />
        <stop offset="0.8" stopColor="#A8926D" />
        <stop offset="1" stopColor="#746347" />
      </linearGradient>
      {/* Smoked graphite alloy — right blade face */}
      <linearGradient id="veyra-engine-graphite" x1="58" y1="8.5" x2="29" y2="59" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#C9C2B2" />
        <stop offset="0.16" stopColor="#8B8A80" />
        <stop offset="0.42" stopColor="#4E5555" />
        <stop offset="0.74" stopColor="#252D2E" />
        <stop offset="1" stopColor="#111718" />
      </linearGradient>
      <linearGradient id="veyra-engine-champagne-edge" x1="20.5" y1="8.5" x2="35.4" y2="59" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#FFFDF7" />
        <stop offset="0.35" stopColor="#F5E8CD" />
        <stop offset="0.7" stopColor="#C7B08A" />
        <stop offset="1" stopColor="#6E9C96" />
      </linearGradient>
      <linearGradient id="veyra-engine-graphite-edge" x1="58" y1="8.5" x2="36.6" y2="59" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#F2FCFD" />
        <stop offset="0.38" stopColor="#C4F1FA" />
        <stop offset="0.72" stopColor="#82DDF0" />
        <stop offset="1" stopColor="#2C6574" />
      </linearGradient>
      <linearGradient id="veyra-engine-core" x1="30" y1="24.6" x2="34" y2="39.4" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#DEFFF7" />
        <stop offset="0.3" stopColor="#78EDD5" />
        <stop offset="0.64" stopColor="#20B89A" />
        <stop offset="1" stopColor="#0D6658" />
      </linearGradient>
      <linearGradient id="veyra-engine-rail" x1="32" y1="12.6" x2="32" y2="46.2" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#62E0C6" stopOpacity="0" />
        <stop offset="0.4" stopColor="#62E0C6" stopOpacity="0.8" />
        <stop offset="0.65" stopColor="#EAF9F4" stopOpacity="0.85" />
        <stop offset="1" stopColor="#62E0C6" stopOpacity="0.1" />
      </linearGradient>
      <radialGradient id="veyra-engine-glow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#62E0C6" stopOpacity="0.7" />
        <stop offset="0.5" stopColor="#20B89A" stopOpacity="0.22" />
        <stop offset="1" stopColor="#20B89A" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="veyra-engine-back" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#1C2A2B" />
        <stop offset="1" stopColor="#0A1112" />
      </linearGradient>
    </defs>
  );
}

function Backplate({ reveal }: { reveal: boolean }) {
  return (
    <g className={reveal ? 'brand-reveal engine-reveal-back' : undefined} opacity="0.9">
      <g transform="translate(0.9 1.05)" fill="url(#veyra-engine-back)">
        <path d={ENGINE_PATHS.bladeRight} />
        <path d={ENGINE_PATHS.bladeLeft} />
      </g>
    </g>
  );
}

function RightBlade({ reveal }: { reveal: boolean }) {
  return (
    <g className={reveal ? 'brand-reveal engine-reveal-right' : undefined}>
      <path d={ENGINE_PATHS.bladeRight} fill="url(#veyra-engine-graphite)" />
      {/* Icy-blue polished outer edge */}
      <path
        d="M58 8.5 L36.6 59"
        fill="none"
        stroke="url(#veyra-engine-graphite-edge)"
        strokeWidth="0.9"
        strokeLinecap="round"
        opacity="0.85"
      />
      {/* Inner bevel facing the channel */}
      <path
        d="M43.5 8.5 L28.6 59"
        fill="none"
        stroke="#E9F7F8"
        strokeWidth="0.45"
        strokeLinecap="round"
        opacity="0.32"
      />
      <path
        d={line(ENGINE_GROOVES[1]!)}
        fill="none"
        stroke="#06090A"
        strokeWidth="0.6"
        opacity="0.5"
      />
      <path
        d="M53 19.9 H40.9"
        fill="none"
        stroke="#C4F1FA"
        strokeWidth="0.35"
        opacity="0.3"
      />
    </g>
  );
}

function LeftBlade({ reveal }: { reveal: boolean }) {
  return (
    <g className={reveal ? 'brand-reveal engine-reveal-left' : undefined}>
      <path d={ENGINE_PATHS.bladeLeft} fill="url(#veyra-engine-champagne)" />
      {/* Polished bevel facing the channel */}
      <path
        d="M20.5 8.5 L35.4 59"
        fill="none"
        stroke="url(#veyra-engine-champagne-edge)"
        strokeWidth="0.95"
        strokeLinecap="round"
        opacity="0.95"
      />
      {/* Outer shadow edge */}
      <path
        d="M6 8.5 L27.4 59"
        fill="none"
        stroke="#2A2218"
        strokeWidth="0.5"
        strokeLinecap="round"
        opacity="0.55"
      />
      <path
        d={line(ENGINE_GROOVES[0]!)}
        fill="none"
        stroke="#1B140C"
        strokeWidth="0.6"
        opacity="0.45"
      />
      <path
        d="M10.9 19.9 H23.2"
        fill="none"
        stroke="#FFF9EC"
        strokeWidth="0.35"
        opacity="0.55"
      />
    </g>
  );
}

function Channel({ reveal }: { reveal: boolean }) {
  return (
    <g className={reveal ? 'brand-reveal engine-reveal-channel' : undefined}>
      <path
        d={ENGINE_CHANNEL_RAIL.map(line).join(' ')}
        fill="none"
        stroke="url(#veyra-engine-rail)"
        strokeWidth="0.55"
        strokeLinecap="round"
      />
      <circle cx="32" cy="12.6" r="0.55" fill="#62E0C6" opacity="0.75" />
      <circle cx="32" cy="46.2" r="0.45" fill="#62E0C6" opacity="0.55" />
    </g>
  );
}

function Core({ reveal }: { reveal: boolean }) {
  return (
    <g className={reveal ? 'brand-reveal engine-reveal-core' : undefined}>
      <ellipse cx="32" cy="32" rx="8" ry="11" fill="url(#veyra-engine-glow)" opacity="0.6" />
      <path d={ENGINE_PATHS.core} fill="url(#veyra-engine-core)" />
      {/* Facets */}
      <path d="M32 24.6 L29.8 32 L32 39.4 Z" fill="#0B5A4D" opacity="0.28" />
      <path d="M32 24.6 L34.2 32 L32 39.4 Z" fill="#E4FFF9" opacity="0.2" />
      <path
        d={ENGINE_PATHS.core}
        fill="none"
        stroke="#B8FFF1"
        strokeWidth="0.35"
        strokeLinejoin="round"
        opacity="0.75"
      />
      <ellipse cx="31.35" cy="29.4" rx="0.55" ry="1.25" transform="rotate(-16 31.35 29.4)" fill="#FFFFFF" opacity="0.78" />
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
  /** Renders the energy rail and channel terminals. */
  signal?: boolean;
  title?: string;
  reveal?: boolean;
  layer?: SigilLayer;
}) {
  return (
    <svg
      viewBox={`0 0 ${ENGINE_MARK_VIEWBOX} ${ENGINE_MARK_VIEWBOX}`}
      className={cn('h-9 w-9 shrink-0', className)}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      <Defs />
      {layer === 'all' && <Backplate reveal={reveal} />}
      {(layer === 'all' || layer === 'blades') && (
        <>
          <RightBlade reveal={reveal} />
          <LeftBlade reveal={reveal} />
        </>
      )}
      {(layer === 'all' || layer === 'channel') && signal && <Channel reveal={reveal} />}
      {(layer === 'all' || layer === 'core') && <Core reveal={reveal} />}
    </svg>
  );
}

/** Dimensional assembly: independent depth planes, precision alignment, light. */
export function SigilAssembly({ className }: { className?: string }) {
  return (
    <div className={cn('sigil-assembly relative aspect-square w-full', className)} aria-hidden="true">
      <div className="sigil-plane sigil-plane-blades">
        <VeyraSigil layer="blades" />
      </div>
      <div className="sigil-plane sigil-plane-core">
        <VeyraSigil layer="core" />
      </div>
      <div className="sigil-plane sigil-plane-channel">
        <VeyraSigil layer="channel" />
      </div>
      <div className="sigil-lightpass" />
    </div>
  );
}
