/**
 * Deterministic geometry helpers for the Nocturne atmospheric system.
 * All coordinates use a normalized 1600x1000 viewBox space.
 */

export type Pt = { x: number; y: number };

export type WaveDef = {
  id: string;
  d: string;
  gradient: string;
  opacity: number;
  glow?: string;
};

export type OrbitDef = {
  id: string;
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  rotate: number;
  stroke: string;
  opacity: number;
  dash?: string;
};

export type NodeDef = {
  id: string;
  cx: number;
  cy: number;
  r: number;
  fill: string;
  glow: string;
  delay: string;
  duration: string;
};

/** Cubic Bezier point at parameter t. */
export function cubicBezier(p0: Pt, p1: Pt, p2: Pt, p3: Pt, t: number): Pt {
  const mt = 1 - t;
  const mt2 = mt * mt;
  const t2 = t * t;
  return {
    x: mt2 * mt * p0.x + 3 * mt2 * t * p1.x + 3 * mt * t2 * p2.x + t2 * t * p3.x,
    y: mt2 * mt * p0.y + 3 * mt2 * t * p1.y + 3 * mt * t2 * p2.y + t2 * t * p3.y,
  };
}

/** Point on a rotated ellipse. angle in radians, rotation in radians. */
export function ellipsePoint(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  angle: number,
  rotation = 0,
): Pt {
  const cosA = Math.cos(angle);
  const sinA = Math.sin(angle);
  const cosR = Math.cos(rotation);
  const sinR = Math.sin(rotation);
  const x = rx * cosA;
  const y = ry * sinA;
  return {
    x: cx + x * cosR - y * sinR,
    y: cy + x * sinR + y * cosR,
  };
}

const DEG = Math.PI / 180;

export const ORBITS: OrbitDef[] = [
  { id: 'o1', cx: 1180, cy: 430, rx: 340, ry: 150, rotate: -18 * DEG, stroke: 'url(#orbit-grad-a)', opacity: 0.28 },
  { id: 'o2', cx: 1180, cy: 430, rx: 265, ry: 118, rotate: -12 * DEG, stroke: 'rgba(233,229,226,0.18)', opacity: 0.22 },
  { id: 'o3', cx: 1180, cy: 430, rx: 430, ry: 190, rotate: -24 * DEG, stroke: 'url(#orbit-grad-b)', opacity: 0.16, dash: '2 10' },
  { id: 'o4', cx: 1180, cy: 430, rx: 190, ry: 84, rotate: -8 * DEG, stroke: 'rgba(180,123,145,0.2)', opacity: 0.2 },
  { id: 'o5', cx: 1180, cy: 430, rx: 520, ry: 230, rotate: -30 * DEG, stroke: 'rgba(140,164,189,0.12)', opacity: 0.12, dash: '1 14' },
];

export const NODES: NodeDef[] = [
  { id: 'n1', r: 4.5, fill: '#C995A8', glow: 'url(#node-glow-rose)', delay: '0s', duration: '18s', ...(() => { const p = ellipsePoint(1180, 430, 340, 150, -0.55, -18 * DEG); return { cx: p.x, cy: p.y }; })() },
  { id: 'n2', r: 3.5, fill: '#8CBBC4', glow: 'url(#node-glow-cyan)', delay: '-4s', duration: '22s', ...(() => { const p = ellipsePoint(1180, 430, 265, 118, 2.25, -12 * DEG); return { cx: p.x, cy: p.y }; })() },
  { id: 'n3', r: 3, fill: '#E9E5E2', glow: 'url(#node-glow-silver)', delay: '-8s', duration: '26s', ...(() => { const p = ellipsePoint(1180, 430, 430, 190, 1.1, -24 * DEG); return { cx: p.x, cy: p.y }; })() },
  { id: 'n4', r: 2.8, fill: '#B9A2C8', glow: 'url(#node-glow-violet)', delay: '-2s', duration: '16s', ...(() => { const p = ellipsePoint(1180, 430, 190, 84, 3.55, -8 * DEG); return { cx: p.x, cy: p.y }; })() },
  { id: 'n5', r: 2.2, fill: '#7FA8A3', glow: 'url(#node-glow-emerald)', delay: '-11s', duration: '20s', ...(() => { const p = ellipsePoint(1180, 430, 340, 150, 2.7, -18 * DEG); return { cx: p.x, cy: p.y }; })() },
];

/**
 * Large flowing wave paths. Each extends beyond the 1600x1000 viewBox
 * so edges are never visible. Cubic Bezier curves (C/S) create smooth flow.
 */
export const WAVES: WaveDef[] = [
  {
    id: 'wave-upper-left',
    d: [
      'M -120 -40',
      'C 120 20, 260 120, 420 160',
      'C 620 210, 760 120, 940 170',
      'S 1240 340, 1460 280',
      'C 1540 250, 1640 210, 1720 220',
      'L 1720 -120',
      'L -120 -120',
      'Z',
    ].join(' '),
    gradient: 'url(#wave-grad-top)',
    opacity: 0.72,
    glow: 'url(#wave-glow-line-a)',
  },
  {
    id: 'wave-lower-left',
    d: [
      'M -120 1080',
      'L -120 620',
      'C 80 560, 240 700, 430 760',
      'C 640 830, 760 700, 980 760',
      'S 1280 920, 1500 860',
      'C 1600 830, 1680 850, 1740 840',
      'L 1740 1120',
      'Z',
    ].join(' '),
    gradient: 'url(#wave-grad-bottom)',
    opacity: 0.8,
    glow: 'url(#wave-glow-line-b)',
  },
  {
    id: 'wave-right',
    d: [
      'M 1720 -80',
      'L 1080 -80',
      'C 1120 80, 1240 120, 1200 260',
      'C 1160 390, 1000 430, 1040 560',
      'S 1260 700, 1220 840',
      'C 1190 940, 1300 1020, 1400 1100',
      'L 1740 1100',
      'Z',
    ].join(' '),
    gradient: 'url(#wave-grad-right)',
    opacity: 0.45,
  },
  {
    id: 'wave-mid-ribbon',
    d: [
      'M -80 520',
      'C 140 470, 280 600, 500 560',
      'C 720 520, 860 420, 1080 470',
      'S 1380 620, 1680 560',
      'L 1680 640',
      'C 1400 700, 1260 580, 1040 600',
      'S 700 700, 480 660',
      'C 280 620, 140 700, -80 640',
      'Z',
    ].join(' '),
    gradient: 'url(#wave-grad-ribbon)',
    opacity: 0.22,
  },
];
