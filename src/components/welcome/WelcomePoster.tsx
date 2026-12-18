import { cn } from '@/lib/utils';
import {
  ENGINE_CHANNEL_RAIL,
  ENGINE_GROOVES,
  ENGINE_PATHS,
  type MarkPoint,
} from '@/components/brand/engineMark';

/**
 * Static, server-rendered poster of The Origin Engine chamber. It is the
 * complete composition for reduced-motion visitors, the WebGL fallback, and
 * the first paint while the 3D scene is still loading. Every gradient ID is
 * prefixed so it never collides with the header's vector Engine Mark.
 */

const line = ([a, b]: readonly [MarkPoint, MarkPoint]) => `M${a[0]} ${a[1]} L${b[0]} ${b[1]}`;

export function WelcomePoster({ className }: { className?: string }) {
  return (
    <div className={cn('oe-poster', className)} aria-hidden="true">
      <svg
        className="oe-poster-svg"
        viewBox="0 0 1440 1000"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        role="presentation"
      >
        <defs>
          <radialGradient id="op-bg" cx="0.5" cy="0.36" r="0.78">
            <stop offset="0" stopColor="#10201F" />
            <stop offset="0.32" stopColor="#0A1213" />
            <stop offset="0.7" stopColor="#070A0A" />
            <stop offset="1" stopColor="#050808" />
          </radialGradient>
          <radialGradient id="op-portal" cx="0.5" cy="0.42" r="0.62">
            <stop offset="0" stopColor="#173330" />
            <stop offset="0.42" stopColor="#0B1617" />
            <stop offset="1" stopColor="#070A0A" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="op-wall" x1="0" y1="0" x2="0.6" y2="1">
            <stop offset="0" stopColor="#111A1B" />
            <stop offset="1" stopColor="#070B0C" />
          </linearGradient>
          <linearGradient id="op-pillar" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#0A1011" />
            <stop offset="0.42" stopColor="#1C2627" />
            <stop offset="0.72" stopColor="#121A1B" />
            <stop offset="1" stopColor="#080C0D" />
          </linearGradient>
          <linearGradient id="op-lintel" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#202A2B" />
            <stop offset="1" stopColor="#0B1011" />
          </linearGradient>
          <linearGradient id="op-floor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0C1213" />
            <stop offset="0.45" stopColor="#080C0D" />
            <stop offset="1" stopColor="#050808" />
          </linearGradient>
          <linearGradient id="op-plate" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#111819" />
            <stop offset="1" stopColor="#070B0C" />
          </linearGradient>
          <linearGradient id="op-beam" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#F5EFE1" stopOpacity="0.36" />
            <stop offset="0.45" stopColor="#D6C6A3" stopOpacity="0.11" />
            <stop offset="1" stopColor="#D6C6A3" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="op-corebeam" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#62E0C6" stopOpacity="0.34" />
            <stop offset="0.55" stopColor="#20B89A" stopOpacity="0.14" />
            <stop offset="1" stopColor="#20B89A" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="op-icebeam" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#82DDF0" stopOpacity="0.26" />
            <stop offset="1" stopColor="#82DDF0" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="op-floor-glow" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#20B89A" stopOpacity="0.42" />
            <stop offset="0.45" stopColor="#20B89A" stopOpacity="0.14" />
            <stop offset="1" stopColor="#20B89A" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="op-floor-champagne" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#D6C6A3" stopOpacity="0.2" />
            <stop offset="1" stopColor="#D6C6A3" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="op-violet" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#6250A6" stopOpacity="0.4" />
            <stop offset="1" stopColor="#6250A6" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="op-rose" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#B96D91" stopOpacity="0.32" />
            <stop offset="1" stopColor="#B96D91" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="op-bottomfade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#070A0A" stopOpacity="0" />
            <stop offset="1" stopColor="#070A0A" stopOpacity="0.92" />
          </linearGradient>
          <radialGradient id="op-emcore" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#9BF6E3" stopOpacity="0.7" />
            <stop offset="0.35" stopColor="#20B89A" stopOpacity="0.3" />
            <stop offset="1" stopColor="#20B89A" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="op-railglow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#62E0C6" stopOpacity="0" />
            <stop offset="0.5" stopColor="#9BF6E3" stopOpacity="0.9" />
            <stop offset="1" stopColor="#62E0C6" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="op-champagne" x1="6" y1="8.5" x2="34" y2="59" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#FFF9EC" />
            <stop offset="0.22" stopColor="#EFE2C5" />
            <stop offset="0.52" stopColor="#D6C6A3" />
            <stop offset="0.8" stopColor="#A8926D" />
            <stop offset="1" stopColor="#746347" />
          </linearGradient>
          <linearGradient id="op-edge-champ" x1="20.5" y1="8.5" x2="35.4" y2="59" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#FFFDF7" />
            <stop offset="0.35" stopColor="#F5E8CD" />
            <stop offset="0.7" stopColor="#C7B08A" />
            <stop offset="1" stopColor="#6E9C96" />
          </linearGradient>
          <linearGradient id="op-graphite" x1="58" y1="8.5" x2="29" y2="59" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#C9C2B2" />
            <stop offset="0.16" stopColor="#8B8A80" />
            <stop offset="0.42" stopColor="#4E5555" />
            <stop offset="0.74" stopColor="#252D2E" />
            <stop offset="1" stopColor="#111718" />
          </linearGradient>
          <linearGradient id="op-edge-graph" x1="58" y1="8.5" x2="36.6" y2="59" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#F2FCFD" />
            <stop offset="0.38" stopColor="#C4F1FA" />
            <stop offset="0.72" stopColor="#82DDF0" />
            <stop offset="1" stopColor="#2C6574" />
          </linearGradient>
          <linearGradient id="op-core" x1="30" y1="24.6" x2="34" y2="39.4" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#E4FFF8" />
            <stop offset="0.3" stopColor="#78EDD5" />
            <stop offset="0.64" stopColor="#20B89A" />
            <stop offset="1" stopColor="#0D6658" />
          </linearGradient>
          <linearGradient id="op-rail" x1="32" y1="12.6" x2="32" y2="46.2" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#62E0C6" stopOpacity="0" />
            <stop offset="0.35" stopColor="#62E0C6" stopOpacity="0.85" />
            <stop offset="0.65" stopColor="#EAF9F4" stopOpacity="0.9" />
            <stop offset="1" stopColor="#62E0C6" stopOpacity="0.15" />
          </linearGradient>
        </defs>

        {/* Obsidian chamber backdrop */}
        <rect width="1440" height="1000" fill="url(#op-bg)" />

        {/* Deep opening behind the portal */}
        <rect x="486" y="74" width="468" height="628" fill="url(#op-portal)" />

        {/* Layered side walls with hairline luminous seams */}
        <g>
          <polygon points="-20,-20 318,-20 268,700 -20,700" fill="url(#op-wall)" />
          <polygon points="96,-20 150,-20 130,700 76,700" fill="#0E1516" opacity="0.8" />
          <rect x="214" y="112" width="3" height="430" fill="#D6C6A3" opacity="0.24" />
          <rect x="262" y="150" width="1.5" height="360" fill="#D6C6A3" opacity="0.12" />
          <polygon points="1460,-20 1122,-20 1172,700 1460,700" fill="url(#op-wall)" />
          <polygon points="1344,-20 1290,-20 1310,700 1364,700" fill="#0E1516" opacity="0.8" />
          <rect x="1223" y="112" width="3" height="430" fill="#D6C6A3" opacity="0.24" />
          <rect x="1176" y="150" width="1.5" height="360" fill="#D6C6A3" opacity="0.12" />
        </g>

        {/* Volumetric shafts: champagne key, icy-blue rim, emerald core column */}
        <g style={{ mixBlendMode: 'screen' }}>
          <polygon points="524,84 916,84 1070,704 372,704" fill="url(#op-beam)" />
          <polygon points="452,84 512,84 262,704 60,704" fill="url(#op-icebeam)" opacity="0.8" />
          <polygon points="688,352 752,352 908,704 532,704" fill="url(#op-corebeam)" />
        </g>

        {/* Reflective floor */}
        <rect x="0" y="690" width="1440" height="310" fill="url(#op-floor)" />
        <line x1="0" y1="690" x2="1440" y2="690" stroke="#D6C6A3" strokeOpacity="0.12" />
        <ellipse cx="720" cy="726" rx="440" ry="104" fill="url(#op-floor-glow)" />
        <ellipse cx="770" cy="716" rx="250" ry="64" fill="url(#op-floor-champagne)" />
        <ellipse cx="300" cy="790" rx="310" ry="132" fill="url(#op-violet)" />
        <ellipse cx="1160" cy="770" rx="290" ry="124" fill="url(#op-rose)" />

        {/* Engineered floor plates, separated to reveal the centre channel */}
        <polygon points="-20,716 462,704 330,1010 -20,1010" fill="url(#op-plate)" opacity="0.82" />
        <polygon points="1460,716 978,704 1110,1010 1460,1010" fill="url(#op-plate)" opacity="0.82" />
        <g stroke="#82DDF0" strokeWidth="1.3" opacity="0.32">
          <line x1="452" y1="706" x2="320" y2="1000" />
          <line x1="988" y1="706" x2="1120" y2="1000" />
        </g>

        {/* Floor light path leading from the visitor to the dais */}
        <g stroke="#36D9BD" strokeWidth="2.4" strokeLinecap="round" opacity="0.52">
          <line x1="656" y1="1000" x2="690" y2="748" />
          <line x1="784" y1="1000" x2="750" y2="748" />
        </g>
        <g stroke="#82DDF0" strokeWidth="1.2" strokeLinecap="round" opacity="0.3">
          <line x1="602" y1="1000" x2="664" y2="748" />
          <line x1="838" y1="1000" x2="776" y2="748" />
        </g>

        {/* Portal pillars, lintel and overhead light slot */}
        <g>
          <rect x="436" y="74" width="64" height="630" fill="url(#op-pillar)" />
          <rect x="940" y="74" width="64" height="630" fill="url(#op-pillar)" />
          <rect x="498.5" y="112" width="2" height="528" fill="#EADFC9" opacity="0.36" />
          <rect x="939.5" y="112" width="2" height="528" fill="#EADFC9" opacity="0.36" />
          <rect x="466" y="120" width="1.4" height="510" fill="#F5EFE1" opacity="0.16" />
          <rect x="972.6" y="120" width="1.4" height="510" fill="#F5EFE1" opacity="0.16" />
          <rect x="418" y="48" width="604" height="28" fill="url(#op-lintel)" />
          <rect x="504" y="82" width="432" height="5" rx="2.5" fill="#F5EFE1" opacity="0.78" />
          <rect x="452" y="72" width="536" height="26" fill="#F5EFE1" opacity="0.05" />
        </g>

        {/* Dais / plinth */}
        <ellipse cx="720" cy="716" rx="202" ry="32" fill="#040707" opacity="0.75" />
        <ellipse cx="720" cy="704" rx="184" ry="28" fill="#101718" stroke="#2E3A3B" strokeWidth="1.2" />
        <ellipse cx="720" cy="702" rx="148" ry="20" stroke="#62E0C6" strokeWidth="1.8" opacity="0.82" />
        <ellipse cx="720" cy="702" rx="167" ry="23.5" stroke="#D6C6A3" strokeWidth="1" opacity="0.28" />

        {/* The Engine Mark — same geometry as the 3D sculpture */}
        <g transform="translate(720 396) scale(8.25) translate(-32 -33.75)">
          <ellipse cx="32" cy="32" rx="11" ry="16" fill="url(#op-emcore)" opacity="0.8" />
          {/* Extrusion depth behind the blades */}
          <g transform="translate(0.5 0.62)" opacity="0.9">
            <path d={ENGINE_PATHS.bladeRight} fill="#040808" />
            <path d={ENGINE_PATHS.bladeLeft} fill="#040808" />
          </g>
          {/* Right blade (behind): smoked graphite alloy */}
          <path d={ENGINE_PATHS.bladeRight} fill="url(#op-graphite)" />
          <path d="M58 8.5L36.6 59" stroke="url(#op-edge-graph)" strokeWidth="0.85" strokeLinecap="round" opacity="0.9" />
          <path d="M43.5 8.5L28.6 59" stroke="#D8F2F4" strokeWidth="0.34" opacity="0.4" />
          <path d={line(ENGINE_GROOVES[1]!)} stroke="#050809" strokeWidth="0.5" opacity="0.62" />
          <path d="M53 19.8H40.8" stroke="#BFEAF1" strokeWidth="0.28" opacity="0.42" />

          {/* Channel glow + energy rail */}
          <ellipse cx="32" cy="26" rx="1.4" ry="9" fill="url(#op-railglow)" opacity="0.5" />
          <path
            d={ENGINE_CHANNEL_RAIL.map(line).join(' ')}
            stroke="url(#op-rail)"
            strokeWidth="0.5"
            strokeLinecap="round"
          />
          <circle cx="32" cy="12.6" r="0.5" fill="#7BF0DA" opacity="0.85" />
          <circle cx="32" cy="46.2" r="0.42" fill="#7BF0DA" opacity="0.6" />

          {/* Left blade (front): brushed champagne alloy */}
          <path d={ENGINE_PATHS.bladeLeft} fill="url(#op-champagne)" />
          <path d="M20.5 8.5L35.4 59" stroke="url(#op-edge-champ)" strokeWidth="0.86" strokeLinecap="round" />
          <path d="M6 8.5L27.4 59" stroke="#241B10" strokeWidth="0.4" strokeLinecap="round" opacity="0.55" />
          <path d={line(ENGINE_GROOVES[0]!)} stroke="#171008" strokeWidth="0.5" opacity="0.55" />
          <path d="M10.9 19.8H23.2" stroke="#FFF6E4" strokeWidth="0.28" opacity="0.6" />

          {/* Faceted emerald core */}
          <ellipse cx="32" cy="32" rx="4.6" ry="8.6" fill="url(#op-emcore)" opacity="0.72" />
          <path
            d={ENGINE_PATHS.core}
            fill="url(#op-core)"
            stroke="#C4FFF3"
            strokeWidth="0.28"
            strokeLinejoin="round"
          />
          <path d="M32 24.6L29.8 32L32 39.4Z" fill="#074A40" opacity="0.38" />
          <path d="M32 24.6L34.2 32L32 39.4Z" fill="#E8FFF9" opacity="0.25" />
          <ellipse cx="31.35" cy="29.2" rx="0.45" ry="1.1" transform="rotate(-16 31.35 29.2)" fill="#FFFFFF" opacity="0.8" />
        </g>

        <rect x="0" y="800" width="1440" height="200" fill="url(#op-bottomfade)" />
      </svg>
      <div className="oe-poster-vignette" />
    </div>
  );
}
