'use client';

import { useId } from 'react';

/**
 * Static architectural poster for the Secure Access chamber.
 *
 * It is shown while the WebGL scene is loading, on small screens, when the
 * visitor prefers reduced motion and when WebGL is unavailable. It is pure SVG
 * so it costs no GPU time and remains crisp at every viewport size.
 */
export function LoginChamberPoster({ className }: { className?: string }) {
  const prefix = `chamber-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  return (
    <svg
      viewBox="0 0 900 1200"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id={`${prefix}-ground`} cx="50%" cy="38%" r="76%">
          <stop offset="0" stopColor="#111b1b" />
          <stop offset="0.42" stopColor="#0a1112" />
          <stop offset="0.76" stopColor="#060a0a" />
          <stop offset="1" stopColor="#040606" />
        </radialGradient>
        <radialGradient id={`${prefix}-emerald`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#62e0c6" stopOpacity="0.5" />
          <stop offset="0.32" stopColor="#20b89a" stopOpacity="0.22" />
          <stop offset="1" stopColor="#20b89a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${prefix}-ice`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#82ddf0" stopOpacity="0.28" />
          <stop offset="1" stopColor="#82ddf0" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${prefix}-violet`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#6250a6" stopOpacity="0.24" />
          <stop offset="1" stopColor="#6250a6" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${prefix}-core`} cx="50%" cy="42%" r="52%">
          <stop offset="0" stopColor="#f2fffb" />
          <stop offset="0.2" stopColor="#8ff5df" />
          <stop offset="0.48" stopColor="#20b89a" />
          <stop offset="0.8" stopColor="#0d5d50" />
          <stop offset="1" stopColor="#062622" />
        </radialGradient>
        <linearGradient id={`${prefix}-titanium`} x1="0" y1="0" x2="1" y2="0.15">
          <stop offset="0" stopColor="#111819" />
          <stop offset="0.14" stopColor="#53605f" />
          <stop offset="0.33" stopColor="#cbd4d0" />
          <stop offset="0.48" stopColor="#788584" />
          <stop offset="0.67" stopColor="#d6ddda" />
          <stop offset="0.84" stopColor="#465251" />
          <stop offset="1" stopColor="#0d1415" />
        </linearGradient>
        <linearGradient id={`${prefix}-champagne`} x1="0" y1="0" x2="1" y2="0.1">
          <stop offset="0" stopColor="#3d372b" />
          <stop offset="0.22" stopColor="#a99770" />
          <stop offset="0.46" stopColor="#f3ead6" />
          <stop offset="0.62" stopColor="#b8a681" />
          <stop offset="0.82" stopColor="#e2d4b5" />
          <stop offset="1" stopColor="#332e24" />
        </linearGradient>
        <linearGradient id={`${prefix}-glass`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#9ad8d0" stopOpacity="0.16" />
          <stop offset="0.38" stopColor="#17302f" stopOpacity="0.3" />
          <stop offset="0.7" stopColor="#0a1515" stopOpacity="0.55" />
          <stop offset="1" stopColor="#7fc8c1" stopOpacity="0.1" />
        </linearGradient>
        <linearGradient id={`${prefix}-floor`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0d1617" stopOpacity="0" />
          <stop offset="0.45" stopColor="#102021" stopOpacity="0.9" />
          <stop offset="1" stopColor="#050808" />
        </linearGradient>
        <linearGradient id={`${prefix}-shaft`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f1e6d1" stopOpacity="0.16" />
          <stop offset="0.55" stopColor="#f1e6d1" stopOpacity="0.045" />
          <stop offset="1" stopColor="#f1e6d1" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${prefix}-shaft-emerald`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#62e0c6" stopOpacity="0.13" />
          <stop offset="1" stopColor="#62e0c6" stopOpacity="0" />
        </linearGradient>
        <filter id={`${prefix}-blur`} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="18" />
        </filter>
        <filter id={`${prefix}-soft-glow`} x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="6" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id={`${prefix}-haze`} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="34" />
        </filter>
        <radialGradient id={`${prefix}-vignette`} cx="50%" cy="46%" r="72%">
          <stop offset="0.45" stopColor="#000000" stopOpacity="0" />
          <stop offset="1" stopColor="#000000" stopOpacity="0.7" />
        </radialGradient>
      </defs>

      <rect width="900" height="1200" fill="url(#${prefix}-ground)" />

      {/* Atmospheric colour fields */}
      <ellipse cx="430" cy="470" rx="390" ry="420" fill="url(#${prefix}-emerald)" />
      <ellipse cx="760" cy="560" rx="260" ry="430" fill="url(#${prefix}-ice)" />
      <ellipse cx="130" cy="700" rx="250" ry="400" fill="url(#${prefix}-violet)" />
      <ellipse cx="450" cy="1050" rx="420" ry="170" fill="#20b89a" opacity="0.055" filter="url(#${prefix}-haze)" />

      {/* Architectural grid and distant wall */}
      <g opacity="0.5">
        {Array.from({ length: 15 }, (_, index) => {
          const x = 55 + index * 58;
          return <line key={x} x1={x} y1="120" x2={x} y2="1000" stroke="#b8c7c4" strokeOpacity={index % 3 === 0 ? 0.09 : 0.045} />;
        })}
        <line x1="42" y1="1040" x2="858" y2="1040" stroke="#d6c6a3" strokeOpacity="0.11" />
        <line x1="42" y1="116" x2="858" y2="116" stroke="#d6c6a3" strokeOpacity="0.08" />
      </g>

      {/* Rear aperture */}
      <g fill="none">
        <ellipse cx="450" cy="545" rx="306" ry="330" stroke="#d6c6a3" strokeOpacity="0.12" />
        <ellipse cx="450" cy="545" rx="340" ry="366" stroke="#82ddf0" strokeOpacity="0.07" />
        <ellipse cx="450" cy="545" rx="266" ry="288" stroke="#20b89a" strokeOpacity="0.11" strokeDasharray="1 11" />
        <circle cx="450" cy="545" r="205" fill="#06100f" fillOpacity="0.55" stroke="#d6c6a3" strokeOpacity="0.08" />
      </g>

      {/* Controlled shafts of light */}
      <g>
        <polygon points="258,0 350,0 470,860 318,860" fill="url(#${prefix}-shaft)" />
        <polygon points="520,0 576,0 610,780 498,780" fill="url(#${prefix}-shaft-emerald)" />
        <polygon points="690,0 748,0 640,820 566,820" fill="url(#${prefix}-shaft)" opacity="0.55" />
      </g>

      {/* Floor and reflection */}
      <ellipse cx="450" cy="1010" rx="390" ry="124" fill="url(#${prefix}-floor)" />
      <ellipse cx="450" cy="1020" rx="250" ry="40" fill="#20b89a" opacity="0.12" filter="url(#${prefix}-blur)" />
      <ellipse cx="450" cy="1016" rx="170" ry="22" fill="#62e0c6" opacity="0.16" filter="url(#${prefix}-blur)" />
      <g opacity="0.22" transform="translate(0 1040) scale(1 -0.32)">
        <path d="M300 0 L360 -620 L540 -620 L600 0 Z" fill="url(#${prefix}-titanium)" />
        <path d="M420 0 L450 -700 L480 0 Z" fill="url(#${prefix}-champagne)" />
      </g>

      {/* Chamber sculpture */}
      <g transform="translate(450 560)">
        {/* Outer smoked-glass fins */}
        <g opacity="0.9">
          <path d="M-208 -360 L-148 -386 L-92 300 L-154 330 Z" fill="url(#${prefix}-glass)" stroke="#9ad8d0" strokeOpacity="0.15" />
          <path d="M208 -360 L148 -386 L92 300 L154 330 Z" fill="url(#${prefix}-glass)" stroke="#9ad8d0" strokeOpacity="0.15" />
          <path d="M-108 -420 L108 -420 L134 336 L-134 336 Z" fill="url(#${prefix}-glass)" opacity="0.55" />
        </g>

        {/* Central champagne spine */}
        <path d="M-11 -470 L11 -470 L18 340 L-18 340 Z" fill="url(#${prefix}-champagne)" opacity="0.92" />
        <path d="M-2 -470 L2 -470 L5 340 L-5 340 Z" fill="#f7f0e2" opacity="0.65" />

        {/* Four interlocking titanium blades */}
        <g filter="url(#${prefix}-soft-glow)">
          <path d="M-202 -362 L-126 -406 L-68 -286 L-112 340 L-190 302 Z" fill="url(#${prefix}-titanium)" />
          <path d="M202 -362 L126 -406 L68 -286 L112 340 L190 302 Z" fill="url(#${prefix}-titanium)" />
          <path d="M-286 -170 L-222 -220 L-160 -96 L-206 328 L-278 288 Z" fill="url(#${prefix}-titanium)" opacity="0.82" />
          <path d="M286 -170 L222 -220 L160 -96 L206 328 L278 288 Z" fill="url(#${prefix}-titanium)" opacity="0.82" />
        </g>

        {/* Polished champagne edges */}
        <g fill="none" strokeLinecap="round">
          <path d="M-198 -352 L-124 -394 L-74 -288" stroke="url(#${prefix}-champagne)" strokeWidth="2.2" />
          <path d="M198 -352 L124 -394 L74 -288" stroke="url(#${prefix}-champagne)" strokeWidth="2.2" />
          <path d="M-284 -162 L-222 -210 L-164 -94" stroke="url(#${prefix}-champagne)" strokeWidth="1.5" opacity="0.7" />
          <path d="M284 -162 L222 -210 L164 -94" stroke="url(#${prefix}-champagne)" strokeWidth="1.5" opacity="0.7" />
        </g>

        {/* Horizontal collars */}
        <g fill="none" stroke="#d6c6a3" strokeOpacity="0.28">
          <ellipse cx="0" cy="-268" rx="112" ry="28" />
          <ellipse cx="0" cy="262" rx="138" ry="34" />
          <ellipse cx="0" cy="292" rx="98" ry="22" stroke="#82ddf0" strokeOpacity="0.16" />
        </g>

        {/* Orbitals */}
        <g fill="none">
          <ellipse cx="0" cy="20" rx="244" ry="82" stroke="#82ddf0" strokeOpacity="0.34" transform="rotate(-18)" />
          <ellipse cx="0" cy="20" rx="284" ry="104" stroke="#d6c6a3" strokeOpacity="0.22" transform="rotate(24)" />
          <ellipse cx="0" cy="20" rx="202" ry="66" stroke="#6250a6" strokeOpacity="0.36" transform="rotate(62)" />
          <circle cx="216" cy="-42" r="4.5" fill="#82ddf0" opacity="0.9" />
          <circle cx="-196" cy="96" r="3.5" fill="#d6c6a3" opacity="0.8" />
          <circle cx="52" cy="-118" r="3" fill="#b96d91" opacity="0.8" />
        </g>

        {/* Core halo and core */}
        <circle cx="0" cy="14" r="132" fill="url(#${prefix}-emerald)" filter="url(#${prefix}-blur)" />
        <circle cx="0" cy="14" r="42" fill="#20b89a" opacity="0.28" filter="url(#${prefix}-blur)" />
        <g filter="url(#${prefix}-soft-glow)">
          <path d="M0 -62 L46 14 L0 90 L-46 14 Z" fill="url(#${prefix}-core)" stroke="#8ff5df" strokeOpacity="0.5" />
          <path d="M0 -40 L28 14 L0 58 L-28 14 Z" fill="none" stroke="#c8fff3" strokeOpacity="0.55" />
          <path d="M0 -62 L0 90 M-46 14 L46 14" stroke="#c8fff3" strokeOpacity="0.26" />
        </g>
        <circle cx="0" cy="14" r="4" fill="#f2fffb" />
      </g>

      {/* Fine technical markings */}
      <g fill="none" stroke="#d6c6a3" strokeOpacity="0.18">
        <path d="M56 160 L56 210 M56 160 L106 160" />
        <path d="M844 160 L844 210 M844 160 L794 160" />
        <path d="M56 960 L56 1010 M56 1010 L106 1010" />
        <path d="M844 960 L844 1010 M844 1010 L794 1010" />
      </g>
      <g fill="#d6c6a3" opacity="0.38" fontFamily="monospace" fontSize="9" letterSpacing="3">
        <text x="56" y="144">CHAMBER / 01</text>
        <text x="704" y="144">SECURE / ACCESS</text>
      </g>

      {/* Vignette */}
      <rect width="900" height="1200" fill="url(#${prefix}-vignette)" />
    </svg>
  );
}
