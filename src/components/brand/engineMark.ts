/**
 * THE ENGINE MARK — one geometry shared by the vector identity, favicon,
 * poster and the full WebGL sculpture.
 *
 * Two precision-cut blades lean into each other to form a V. Their inner
 * edges open a tapered negative-space channel above the crossing point and
 * interlock as overlapping tips below it. A faceted emerald core sits inside
 * the channel.
 *
 * Coordinates live in a 64 × 64 mark grid with the optical centre at (32, 32).
 * Do not edit the SVG and the 3D sculpture separately: both read these shapes.
 */
export const ENGINE_MARK_VIEWBOX = 64;
export const ENGINE_MARK_CENTER = 32;

export type MarkPoint = readonly [number, number];

/** Left blade: in front, champagne alloy. Top edge y=8.5, tip y=59. */
export const ENGINE_BLADE_LEFT: readonly MarkPoint[] = [
  [6, 8.5],
  [20.5, 8.5],
  [35.4, 59],
  [27.4, 59],
];

/** Right blade: behind, smoked graphite alloy. Mirrored and interlocked. */
export const ENGINE_BLADE_RIGHT: readonly MarkPoint[] = [
  [58, 8.5],
  [43.5, 8.5],
  [28.6, 59],
  [36.6, 59],
];

/** Faceted emerald core suspended inside the central channel. */
export const ENGINE_CORE: readonly MarkPoint[] = [
  [32, 24.6],
  [34.2, 32],
  [32, 39.4],
  [29.8, 32],
];

/** Vertical energy channel running through the core. */
export const ENGINE_CHANNEL_RAIL: ReadonlyArray<readonly [MarkPoint, MarkPoint]> = [
  [
    [32, 12.6],
    [32, 23.2],
  ],
  [
    [32, 40.8],
    [32, 46.2],
  ],
];

/** Machined groove across each blade, near the shoulder. */
export const ENGINE_GROOVES: ReadonlyArray<readonly [MarkPoint, MarkPoint]> = [
  [
    [10.5, 19],
    [23.6, 19],
  ],
  [
    [53.5, 19],
    [40.4, 19],
  ],
];

export function toMarkPath(points: readonly MarkPoint[]): string {
  return `${points.map(([x, y], index) => `${index === 0 ? 'M' : 'L'}${x} ${y}`).join(' ')} Z`;
}

export const ENGINE_PATHS = {
  bladeLeft: toMarkPath(ENGINE_BLADE_LEFT),
  bladeRight: toMarkPath(ENGINE_BLADE_RIGHT),
  core: toMarkPath(ENGINE_CORE),
} as const;

/** Convert mark-grid coordinates into sculpture space (≈ 5 units tall). */
export function markToWorld([x, y]: MarkPoint, scale = 10): [number, number] {
  return [(x - ENGINE_MARK_CENTER) / scale, (ENGINE_MARK_CENTER - y) / scale];
}
