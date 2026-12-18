import { WAVES } from './geometry';

export function WaveLayer() {
  return (
    <svg
      className="ha-waves"
      viewBox="0 0 1600 1000"
      preserveAspectRatio="xMidYMid slice"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
      focusable="false"
    >
      <defs>
        <linearGradient id="wave-grad-top" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#315B59" stopOpacity="0.18" />
          <stop offset="28%" stopColor="#8CA4BD" stopOpacity="0.16" />
          <stop offset="58%" stopColor="#76558B" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#B47B91" stopOpacity="0.06" />
        </linearGradient>

        <linearGradient id="wave-grad-bottom" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#315B59" stopOpacity="0.22" />
          <stop offset="35%" stopColor="#8CBBC4" stopOpacity="0.14" />
          <stop offset="62%" stopColor="#76558B" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#B47B91" stopOpacity="0.1" />
        </linearGradient>

        <linearGradient id="wave-grad-right" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#202638" stopOpacity="0.2" />
          <stop offset="45%" stopColor="#76558B" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#B47B91" stopOpacity="0.12" />
        </linearGradient>

        <linearGradient id="wave-grad-ribbon" x1="0%" y1="50%" x2="100%" y2="50%">
          <stop offset="0%" stopColor="#8CBBC4" stopOpacity="0" />
          <stop offset="20%" stopColor="#8CBBC4" stopOpacity="0.12" />
          <stop offset="50%" stopColor="#B47B91" stopOpacity="0.1" />
          <stop offset="80%" stopColor="#8CA4BD" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#76558B" stopOpacity="0" />
        </linearGradient>

        <linearGradient id="wave-stroke-a" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#8CBBC4" stopOpacity="0" />
          <stop offset="30%" stopColor="#8CBBC4" stopOpacity="0.55" />
          <stop offset="65%" stopColor="#C995A8" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#B47B91" stopOpacity="0" />
        </linearGradient>

        <linearGradient id="wave-stroke-b" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#315B59" stopOpacity="0" />
          <stop offset="25%" stopColor="#7FA8A3" stopOpacity="0.5" />
          <stop offset="60%" stopColor="#8CA4BD" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#76558B" stopOpacity="0" />
        </linearGradient>

        <filter id="wave-blur" x="-10%" y="-10%" width="130%" height="140%" colorInterpolationFilters="sRGB">
          <feGaussianBlur stdDeviation="18" />
        </filter>

        <filter id="wave-edge-glow" x="-5%" y="-20%" width="110%" height="160%" colorInterpolationFilters="sRGB">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Soft under-glow for depth */}
      <g filter="url(#wave-blur)" opacity="0.55">
        <path d={WAVES[0].d} fill="url(#wave-grad-top)" />
        <path d={WAVES[1].d} fill="url(#wave-grad-bottom)" />
      </g>

      {/* Main wave surfaces */}
      {WAVES.map((wave) => (
        <path key={wave.id} d={wave.d} fill={wave.gradient} opacity={wave.opacity} />
      ))}

      {/* Illuminated edge lines (the "lit rim" look) */}
      <path
        d="M -120 620 C 80 560, 240 700, 430 760 C 640 830, 760 700, 980 760 S 1280 920, 1500 860 C 1600 830, 1680 850, 1740 840"
        fill="none"
        stroke="url(#wave-stroke-b)"
        strokeWidth="1.2"
        opacity="0.75"
        filter="url(#wave-edge-glow)"
      />
      <path
        d="M -120 520 C 140 470, 280 600, 500 560 C 720 520, 860 420, 1080 470 S 1380 620, 1680 560"
        fill="none"
        stroke="url(#wave-stroke-a)"
        strokeWidth="0.9"
        opacity="0.55"
        filter="url(#wave-edge-glow)"
      />
      <path
        d="M 420 160 C 620 210, 760 120, 940 170 S 1240 340, 1460 280"
        fill="none"
        stroke="url(#wave-stroke-a)"
        strokeWidth="0.8"
        opacity="0.35"
      />
    </svg>
  );
}
