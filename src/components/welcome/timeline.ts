/**
 * THE THRESHOLD — deterministic timeline for the Welcome experience.
 *
 * One shared clock drives both the DOM typography and the WebGL sculpture, so
 * the experience can run at any frame rate without React re-rendering per
 * frame. Everything here is a pure function of `time` (seconds since the
 * sequence began) and `scroll` (0..1 through the threshold runway):
 *
 *   Awakening   → a distant emerald source wakes the chamber
 *   Assembly    → the two blades travel from separate depth positions into
 *                 precise alignment (engineered ease-out, no overshoot)
 *   Ignition    → the core activates and a light pulse crosses the channel
 *   Material    → champagne / graphite / polished edges / coloured reflections
 *   Brand       → sculpture settles, wordmark, line-timed headline, supporting copy
 *   Idle        → slow autonomous drift and evolving reflections, forever
 */

export const ENGINE_PHASES = {
  awakening: { start: 0, end: 1.9 },
  assembly: { start: 1.4, end: 4.6 },
  ignition: { start: 4.1, end: 5.9 },
  material: { start: 5.0, end: 7.1 },
  brand: { start: 6.1, end: 8.7 },
  idle: { start: 8.7, end: Number.POSITIVE_INFINITY },
} as const;

export type EnginePhase = keyof typeof ENGINE_PHASES;

const PHASE_ORDER: readonly EnginePhase[] = [
  'awakening',
  'assembly',
  'ignition',
  'material',
  'brand',
  'idle',
];

/** Time the "Skip intro" control jumps to (settled composition, idle running). */
export const SKIP_TO_TIME = 9.3;
/**
 * Longest delta accepted by the clock. Large enough that low-frame-rate
 * devices still play in real time (down to ~3 fps), small enough that a
 * throttled or resumed tab never jumps the sequence forward.
 */
export const MAX_FRAME_DELTA = 0.35;

/** Scroll progress where the unauthenticated authentication gate opens. */
export const LOCK_PROGRESS = 0.72;
/** Scroll progress where an authenticated visitor crosses into the website. */
export const COMPLETE_PROGRESS = 0.985;
/** Scrolling back this far below the lock threshold releases the gate. */
export const LOCK_RELEASE_HYSTERESIS = 0.04;

/** Mutable timeline shared between the orchestration loop and the R3F scene. */
export type TimelineHandle = {
  /** Seconds since the sequence began. */
  time: number;
  /** Effective scroll progress — capped at LOCK_PROGRESS while unauthenticated. */
  scroll: number;
  /** Raw scroll progress through the runway (0..1). */
  raw: number;
  /** Reduced-motion visitors get the static composition and no WebGL. */
  reduced: boolean;
};

export function createTimeline(reduced = false): TimelineHandle {
  return { time: 0, scroll: 0, raw: 0, reduced };
}

export function clamp01(value: number): number {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

/** Linear 0..1 progress of `time` inside [start, end], clamped. */
export function span(time: number, start: number, end: number): number {
  if (end <= start) return time >= end ? 1 : 0;
  return clamp01((time - start) / (end - start));
}

/** Exit envelope: the composition recedes as the visitor scrolls toward the threshold. */
export const SCROLL_EXIT_START = 0.36;
export const SCROLL_EXIT_END = 0.72;

export function computeScrollExit(progress: number): number {
  return smoothstep(SCROLL_EXIT_START, SCROLL_EXIT_END, clamp01(progress));
}

export function smoothstep(edge0: number, edge1: number, value: number): number {
  const x = clamp01((value - edge0) / (edge1 - edge0));
  return x * x * (3 - 2 * x);
}

export function easeOutCubic(value: number): number {
  const x = clamp01(value);
  return 1 - Math.pow(1 - x, 3);
}

export function easeOutQuint(value: number): number {
  const x = clamp01(value);
  return 1 - Math.pow(1 - x, 5);
}

export function easeInOutCubic(value: number): number {
  const x = clamp01(value);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/** Blade travel windows inside the Assembly phase. */
const assemblyTimings = {
  leftStart: ENGINE_PHASES.assembly.start + 0.6,
  leftEnd: ENGINE_PHASES.assembly.end,
  rightStart: ENGINE_PHASES.assembly.start,
  rightEnd: ENGINE_PHASES.assembly.end - 0.6,
} as const;

/** The latest phase whose window has begun (overlapping stages resolve by start). */
export function activePhase(time: number): EnginePhase {
  let current: EnginePhase = 'awakening';
  for (const phase of PHASE_ORDER) {
    if (time >= ENGINE_PHASES[phase].start) current = phase;
  }
  return current;
}

export type RevealState = {
  /** Signature wordmark beneath the sculpture. */
  lockup: number;
  line1: number;
  line2: number;
  statement: number;
  description: number;
  /** Header / footer chrome arrival. */
  chrome: number;
};

/** Timed DOM reveal. With reduced motion every element is present immediately. */
export function computeReveal(time: number, reduced = false): RevealState {
  if (reduced) {
    return { lockup: 1, line1: 1, line2: 1, statement: 1, description: 1, chrome: 1 };
  }
  return {
    lockup: easeOutCubic(span(time, 6.1, 6.95)),
    line1: easeOutCubic(span(time, 6.45, 7.4)),
    line2: easeOutCubic(span(time, 6.85, 7.8)),
    statement: easeOutCubic(span(time, 7.6, 8.35)),
    description: easeOutCubic(span(time, 8.0, 8.75)),
    chrome: easeOutCubic(span(time, 0.25, 1.15)),
  };
}

export type EngineState = {
  // Phase envelopes
  awakening: number;
  assembly: number;
  ignition: number;
  pulse: number;
  /** Height of the travelling channel pulse in sculpture-local units. */
  pulseY: number;
  material: number;
  brand: number;
  idleRamp: number;

  // Blade alignment: 1 = locked in final position, 0 = parked in depth
  leftBlade: number;
  rightBlade: number;

  // Light & exposure
  exposure: number;
  envIntensity: number;
  envRotationY: number;
  ambient: number;
  keyLight: number;
  rimLight: number;
  violetLight: number;
  roseLight: number;
  coreLight: number;
  coreEmissive: number;
  coreGlow: number;
  channelOpacity: number;
  floorLine: number;
  shaftOpacity: number;
  backdrop: number;

  // Motion & scroll transformation
  yaw: number;
  pitch: number;
  floatY: number;
  scale: number;
  bladeSplit: number;
  coreScale: number;
  portalOpen: number;
  wallShift: number;
  cameraZoom: number;
  cameraDriftX: number;
  scroll: number;
};

/**
 * Full scene + DOM-adjacent state for the sculpture, environment and camera.
 * No pointer input: every value comes from time and native scroll progress.
 */
export function computeEngineState(time: number, scroll = 0): EngineState {
  const t = Math.max(0, time);
  const s = clamp01(scroll);

  // --- Phase envelopes -----------------------------------------------------
  const awakening = easeOutCubic(span(t, 0.15, 1.9));
  const leftBlade = easeOutQuint(span(t, assemblyTimings.leftStart, assemblyTimings.leftEnd));
  const rightBlade = easeOutQuint(span(t, assemblyTimings.rightStart, assemblyTimings.rightEnd));
  const assembly = (leftBlade + rightBlade) / 2;

  const ignition = easeOutCubic(span(t, ENGINE_PHASES.ignition.start, 5.6));
  const pulseRaw = span(t, 4.35, 5.95);
  const pulse = Math.pow(Math.sin(Math.PI * pulseRaw), 1.4);
  const pulseY = -1.15 + 3.0 * easeInOutCubic(pulseRaw);
  const material = easeInOutCubic(span(t, ENGINE_PHASES.material.start, ENGINE_PHASES.material.end));
  const brand = easeOutCubic(span(t, ENGINE_PHASES.brand.start, ENGINE_PHASES.brand.end));

  const settle = easeOutCubic(span(t, 1.2, 5.2));
  const idleRamp = easeOutCubic(span(t, 7.8, 10.2));
  const idleBreath = Math.sin(t * 0.72);
  const scrollEase = easeInOutCubic(s);
  // Stage the threshold: first draw the sculpture closer, then open the gate.
  const zoomPhase = smoothstep(0.0, 0.62, s);
  const openPhase = smoothstep(0.28, 0.96, s);

  // --- Scroll response -----------------------------------------------------
  const portalOpen = openPhase;
  const wallShift = openPhase;
  const bladeSplit = 0.4 * openPhase;
  const cameraZoom =
    (1 + 0.07 * (1 - easeOutCubic(span(t, 0.2, 4.2)))) * (1 - 0.38 * zoomPhase);

  // --- Light & atmosphere --------------------------------------------------
  const envIntensity = clamp01(
    0.05 + 0.14 * awakening + 0.29 * assembly + 0.58 * material + 0.08 * scrollEase,
  );
  const exposure =
    0.8 + 0.05 * awakening + 0.07 * assembly + 0.14 * material + 0.05 * pulse + 0.02 * scrollEase;
  const ambient =
    0.04 * awakening + 0.1 * assembly + 0.18 * material + 0.02 * scrollEase;

  const keyLight =
    0.2 * awakening +
    0.9 * assembly +
    2.2 * material +
    0.95 * scrollEase +
    0.5 * pulse +
    0.1 * idleBreath * idleRamp;
  const rimLight =
    0.12 * awakening +
    0.5 * assembly +
    1.65 * material +
    0.5 * scrollEase +
    0.08 * Math.sin(t * 0.51 + 1.7) * idleRamp;
  const violetLight =
    (0.55 * material + 0.2 * scrollEase) * (1 + 0.08 * idleBreath * idleRamp);
  const roseLight =
    (0.4 * material + 0.15 * scrollEase) *
    (1 + 0.08 * Math.sin(t * 0.6 + 0.9) * idleRamp);

  const coreLight =
    (0.25 * awakening +
      1.7 * ignition +
      0.55 * material +
      0.95 * pulse +
      0.75 * scrollEase) *
    (1 + 0.06 * idleBreath * idleRamp);
  const coreEmissive =
    0.12 +
    0.2 * awakening +
    1.7 * ignition +
    0.5 * material +
    1.0 * pulse +
    0.45 * scrollEase +
    0.12 * idleBreath * idleRamp;
  const coreGlow = clamp01(
    0.08 * awakening + 0.55 * ignition + 0.2 * material + 0.3 * pulse + 0.15 * scrollEase,
  );
  const channelOpacity = clamp01(
    0.04 * awakening + 0.66 * ignition + 0.16 * material + 0.4 * pulse + 0.15 * scrollEase,
  );
  const floorLine = clamp01(
    0.06 * awakening + 0.34 * ignition + 0.36 * material + 0.16 * pulse + 0.25 * scrollEase,
  );
  const shaftOpacity = clamp01(
    0.1 * awakening + 0.24 * assembly + 0.34 * material + 0.2 * ignition + 0.18 * scrollEase,
  );
  const backdrop = clamp01(0.42 * awakening + 0.18 * assembly + 0.4 * material + 0.15 * scrollEase);

  // --- Autonomous motion ---------------------------------------------------
  const yaw =
    0.24 * (1 - settle) +
    Math.sin(t * 0.17) * 0.065 * idleRamp +
    Math.sin(t * 0.071 + 1.3) * 0.035 * idleRamp +
    0.44 * scrollEase;
  const pitch =
    -0.05 * (1 - settle) + Math.sin(t * 0.13 + 0.6) * 0.022 * idleRamp - 0.05 * scrollEase;
  const floatY =
    -0.06 * (1 - settle) + Math.sin(t * 0.42) * 0.035 * idleRamp + 0.04 * scrollEase;
  const scale = 0.95 + 0.045 * settle + 0.025 * scrollEase;
  const coreScale =
    0.82 +
    0.18 * ignition +
    0.06 * pulse +
    0.025 * idleBreath * idleRamp +
    0.04 * scrollEase;
  const cameraDriftX =
    Math.sin(s * Math.PI) * 0.2 +
    Math.sin(t * 0.11) * 0.05 * idleRamp +
    Math.sin(t * 0.33 + 0.4) * 0.05 * (1 - settle) * awakening;
  const envRotationY = t * 0.045 + scrollEase * 0.55;

  return {
    awakening,
    assembly,
    ignition,
    pulse,
    pulseY,
    material,
    brand,
    idleRamp,
    leftBlade,
    rightBlade,
    exposure,
    envIntensity,
    envRotationY,
    ambient,
    keyLight,
    rimLight,
    violetLight,
    roseLight,
    coreLight,
    coreEmissive,
    coreGlow,
    channelOpacity,
    floorLine,
    shaftOpacity,
    backdrop,
    yaw,
    pitch,
    floatY,
    scale,
    bladeSplit,
    coreScale,
    portalOpen,
    wallShift,
    cameraZoom,
    cameraDriftX,
    scroll: s,
  };
}

/** Assembled sculpture height in world units (used for responsive framing). */
export const SCULPTURE_WORLD = {
  height: 4.5,
  width: 4.6,
  /** Grid centre offset so the visual centroid sits at the group origin. */
  visualOffsetY: 0.16,
  scale: 0.86,
} as const;
