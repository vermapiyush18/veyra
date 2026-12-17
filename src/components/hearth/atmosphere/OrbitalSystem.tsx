import { NODES, ORBITS } from './geometry';

export function OrbitalSystem() {
  return (
    <svg
      className="ha-orbits"
      viewBox="0 0 1600 1000"
      preserveAspectRatio="xMidYMid slice"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
      focusable="false"
    >
      <defs>
        <linearGradient id="orbit-grad-a" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#8CBBC4" stopOpacity="0.1" />
          <stop offset="50%" stopColor="#E9E5E2" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#B47B91" stopOpacity="0.12" />
        </linearGradient>
        <linearGradient id="orbit-grad-b" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#76558B" stopOpacity="0.05" />
          <stop offset="50%" stopColor="#8CA4BD" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#315B59" stopOpacity="0.05" />
        </linearGradient>

        <radialGradient id="node-glow-rose" cx="35%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#F0DDE4" />
          <stop offset="45%" stopColor="#C995A8" />
          <stop offset="100%" stopColor="#B47B91" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="node-glow-cyan" cx="35%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#D9EEF0" />
          <stop offset="45%" stopColor="#8CBBC4" />
          <stop offset="100%" stopColor="#315B59" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="node-glow-silver" cx="35%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="45%" stopColor="#E9E5E2" />
          <stop offset="100%" stopColor="#A8ADB8" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="node-glow-violet" cx="35%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#E6DCF0" />
          <stop offset="45%" stopColor="#9A7AAF" />
          <stop offset="100%" stopColor="#76558B" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="node-glow-emerald" cx="35%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#D5ECEA" />
          <stop offset="45%" stopColor="#7FA8A3" />
          <stop offset="100%" stopColor="#315B59" stopOpacity="0" />
        </radialGradient>

        <filter id="node-soft-glow" x="-200%" y="-200%" width="500%" height="500%" colorInterpolationFilters="sRGB">
          <feGaussianBlur stdDeviation="3.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="node-halo" x="-300%" y="-300%" width="700%" height="700%" colorInterpolationFilters="sRGB">
          <feGaussianBlur stdDeviation="8" />
        </filter>
      </defs>

      {/* Orbital rings */}
      <g className="ha-orbit-rings">
        {ORBITS.map((orbit) => (
          <ellipse
            key={orbit.id}
            cx={orbit.cx}
            cy={orbit.cy}
            rx={orbit.rx}
            ry={orbit.ry}
            transform={`rotate(${(orbit.rotate * 180) / Math.PI} ${orbit.cx} ${orbit.cy})`}
            fill="none"
            stroke={orbit.stroke}
            strokeWidth="0.9"
            strokeDasharray={orbit.dash}
            opacity={orbit.opacity}
          />
        ))}
      </g>

      {/* Small arc accents for the "instrument" feel */}
      <path
        d="M 930 300 A 320 145 -18 0 1 1420 340"
        fill="none"
        stroke="rgba(233,229,226,0.18)"
        strokeWidth="1"
        strokeLinecap="round"
      />
      <path
        d="M 980 560 A 280 125 -12 0 0 1410 500"
        fill="none"
        stroke="rgba(180,123,145,0.16)"
        strokeWidth="0.8"
        strokeLinecap="round"
      />

      {/* Luminous nodes placed on actual orbital paths */}
      <g className="ha-nodes" filter="url(#node-soft-glow)">
        {NODES.map((node) => (
          <g key={node.id}>
            <circle cx={node.cx} cy={node.cy} r={node.r * 3.2} fill={node.fill} opacity="0.12" filter="url(#node-halo)" />
            <circle cx={node.cx} cy={node.cy} r={node.r} fill={node.glow} />
            <circle cx={node.cx} cy={node.cy} r={node.r * 0.35} fill="#F6F3F1" opacity="0.9" />
          </g>
        ))}
      </g>
    </svg>
  );
}
