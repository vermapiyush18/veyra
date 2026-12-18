import { describe, expect, it } from 'vitest';
import {
  COMPLETE_PROGRESS,
  ENGINE_PHASES,
  LOCK_PROGRESS,
  LOCK_RELEASE_HYSTERESIS,
  SCROLL_EXIT_END,
  SCROLL_EXIT_START,
  SKIP_TO_TIME,
  activePhase,
  clamp01,
  computeEngineState,
  computeReveal,
  computeScrollExit,
  easeOutCubic,
  easeOutQuint,
  span,
} from './timeline';

const PHASE_ORDER = ['awakening', 'assembly', 'ignition', 'material', 'brand', 'idle'] as const;

describe('welcome timeline phases', () => {
  it('moves through the six phases in order and never goes back', () => {
    let previous = 0;
    for (let time = 0; time <= 12; time += 0.1) {
      const index = PHASE_ORDER.indexOf(activePhase(time));
      expect(index).toBeGreaterThanOrEqual(previous);
      previous = index;
    }
    expect(activePhase(0)).toBe('awakening');
    expect(activePhase(ENGINE_PHASES.awakening.end + 0.2)).toBe('assembly');
    expect(activePhase(ENGINE_PHASES.ignition.start + 0.1)).toBe('ignition');
    expect(activePhase(ENGINE_PHASES.material.start + 0.1)).toBe('material');
    expect(activePhase(ENGINE_PHASES.brand.start + 0.1)).toBe('brand');
    expect(activePhase(ENGINE_PHASES.brand.end + 0.1)).toBe('idle');
  });

  it('keeps helpers clamped and easing deterministic', () => {
    expect(clamp01(-2)).toBe(0);
    expect(clamp01(2)).toBe(1);
    expect(span(1, 1, 2)).toBe(0);
    expect(span(2, 1, 2)).toBe(1);
    expect(easeOutCubic(0)).toBe(0);
    expect(easeOutCubic(1)).toBe(1);
    expect(easeOutQuint(0.5)).toBeGreaterThan(easeOutCubic(0.5));
  });
});

describe('welcome reveal timing', () => {
  it('reveals all supporting layers for reduced motion immediately', () => {
    expect(computeReveal(0, true)).toEqual({
      lockup: 1,
      line1: 1,
      line2: 1,
      statement: 1,
      description: 1,
      chrome: 1,
    });
  });

  it('times wordmark, headline lines, statement and description in order', () => {
    const start = computeReveal(0);
    expect(start).toEqual({ lockup: 0, line1: 0, line2: 0, statement: 0, description: 0, chrome: 0 });

    const wordmarkFirst = computeReveal(6.3);
    expect(wordmarkFirst.lockup).toBeGreaterThan(0);
    expect(wordmarkFirst.line1).toBe(0);
    expect(wordmarkFirst.statement).toBe(0);

    const lineOne = computeReveal(6.95);
    expect(lineOne.line1).toBeGreaterThan(0);
    expect(lineOne.line2).toBeGreaterThan(0);
    expect(lineOne.line2).toBeLessThan(lineOne.line1);
    expect(lineOne.statement).toBe(0);

    const secondLine = computeReveal(7.7);
    expect(secondLine.line1).toBe(1);
    expect(secondLine.line2).toBeGreaterThan(0);
    expect(secondLine.statement).toBeGreaterThan(0);
    expect(secondLine.description).toBe(0);

    const supporting = computeReveal(8.2);
    expect(supporting.description).toBeGreaterThan(0);

    const settled = computeReveal(ENGINE_PHASES.brand.end + 0.2);
    expect(settled).toEqual({ lockup: 1, line1: 1, line2: 1, statement: 1, description: 1, chrome: 1 });
  });

  it('never decreases and stays within 0..1', () => {
    let previous = computeReveal(0);
    for (let time = 0; time <= 12; time += 0.15) {
      const reveal = computeReveal(time);
      for (const key of Object.keys(reveal) as Array<keyof typeof reveal>) {
        expect(reveal[key]).toBeGreaterThanOrEqual(previous[key] - 1e-9);
        expect(reveal[key]).toBeGreaterThanOrEqual(0);
        expect(reveal[key]).toBeLessThanOrEqual(1);
      }
      previous = reveal;
    }
  });

  it('settles the composition at the Skip intro target', () => {
    expect(SKIP_TO_TIME).toBeGreaterThan(ENGINE_PHASES.brand.end);
    expect(computeReveal(SKIP_TO_TIME).description).toBe(1);
    expect(computeEngineState(SKIP_TO_TIME, 0).brand).toBe(1);
  });
});

describe('welcome engine state', () => {
  it('assembles both blades and ignites the core over time', () => {
    const start = computeEngineState(0, 0);
    expect(start.leftBlade).toBe(0);
    expect(start.rightBlade).toBe(0);
    expect(start.ignition).toBe(0);

    const midway = computeEngineState(3.2, 0);
    expect(midway.rightBlade).toBeGreaterThan(midway.leftBlade);
    expect(midway.leftBlade).toBeGreaterThan(0);

    const assembled = computeEngineState(4.8, 0);
    expect(assembled.leftBlade).toBe(1);
    expect(assembled.rightBlade).toBe(1);

    const preIgnition = computeEngineState(4.2, 0);
    const ignited = computeEngineState(6.4, 0);
    expect(preIgnition.ignition).toBeLessThan(0.25);
    expect(ignited.ignition).toBe(1);
    expect(ignited.coreEmissive).toBeGreaterThan(preIgnition.coreEmissive);
    expect(ignited.channelOpacity).toBeGreaterThan(preIgnition.channelOpacity);
  });

  it('reveals materials, light and reflections without exceeding sane bounds', () => {
    const early = computeEngineState(0.5, 0);
    const late = computeEngineState(9.5, 0);
    expect(late.material).toBe(1);
    expect(late.envIntensity).toBeGreaterThan(early.envIntensity);
    expect(late.exposure).toBeGreaterThan(early.exposure);
    expect(late.envIntensity).toBeLessThanOrEqual(1.14);
    expect(late.exposure).toBeLessThan(1.3);
    expect(late.keyLight).toBeGreaterThan(early.keyLight);
    expect(late.rimLight).toBeGreaterThan(early.rimLight);
    expect(late.violetLight).toBeGreaterThan(0);
    expect(late.roseLight).toBeGreaterThan(0);
    expect(late.coreGlow).toBeGreaterThan(0);
    expect(late.coreGlow).toBeLessThanOrEqual(1);
  });

  it('keeps the idle autonomous and bounded (no aggressive spin, no restart)', () => {
    const a = computeEngineState(20, 0);
    const b = computeEngineState(26, 0);
    expect(a.brand).toBe(1);
    expect(b.brand).toBe(1);
    expect(Math.abs(a.yaw)).toBeLessThan(0.4);
    expect(Math.abs(b.yaw)).toBeLessThan(0.4);
    expect(b.envRotationY).toBeGreaterThan(a.envRotationY);
    expect(b.coreLight).not.toBe(a.coreLight);
    expect(b.envIntensity).toBeCloseTo(a.envIntensity, 5);
    expect(Math.abs(b.floatY - a.floatY)).toBeLessThan(0.2);
  });

  it('clamps scroll and transforms the chamber + camera toward the threshold', () => {
    const low = computeEngineState(12, -1);
    const rest = computeEngineState(12, 0);
    const high = computeEngineState(12, 2);
    const mid = computeEngineState(12, 0.5);
    expect(low.scroll).toBe(0);
    expect(high.scroll).toBe(1);
    expect(low.portalOpen).toBe(rest.portalOpen);
    expect(high.portalOpen).toBe(1);
    expect(mid.portalOpen).toBeGreaterThan(0.2);
    expect(mid.portalOpen).toBeLessThan(0.8);
    expect(high.cameraZoom).toBeLessThan(rest.cameraZoom);
    expect(high.bladeSplit).toBeGreaterThan(rest.bladeSplit);
    expect(high.wallShift).toBe(1);
    expect(high.coreLight).toBeGreaterThan(rest.coreLight);
    expect(high.coreEmissive).toBeGreaterThan(rest.coreEmissive);
    expect(high.channelOpacity).toBeGreaterThan(rest.channelOpacity);
    expect(high.yaw).toBeGreaterThan(rest.yaw);
  });

  it('holds unauthenticated effective progress at the gate threshold', () => {
    expect(LOCK_PROGRESS).toBeGreaterThan(0.5);
    expect(LOCK_PROGRESS).toBeLessThan(COMPLETE_PROGRESS);
    expect(COMPLETE_PROGRESS).toBeLessThan(1);
    expect(LOCK_RELEASE_HYSTERESIS).toBeGreaterThan(0);
    for (const raw of [0, 0.4, LOCK_PROGRESS, 0.9, 1]) {
      const effective = Math.min(raw, LOCK_PROGRESS);
      expect(effective).toBeLessThanOrEqual(LOCK_PROGRESS);
      expect(effective).toBeLessThan(COMPLETE_PROGRESS);
      expect(Number.isFinite(computeEngineState(12, effective).portalOpen)).toBe(true);
    }
  });

  it('recedes the composition smoothly as scroll approaches the threshold', () => {
    expect(computeScrollExit(0)).toBe(0);
    expect(computeScrollExit(-1)).toBe(0);
    expect(computeScrollExit(1)).toBe(1);
    expect(computeScrollExit(SCROLL_EXIT_START)).toBe(0);
    expect(computeScrollExit(SCROLL_EXIT_END)).toBe(1);
    const mid = computeScrollExit((SCROLL_EXIT_START + SCROLL_EXIT_END) / 2);
    expect(mid).toBeCloseTo(0.5, 5);
    let previous = 0;
    for (let raw = 0; raw <= 1; raw += 0.05) {
      const exit = computeScrollExit(raw);
      expect(exit).toBeGreaterThanOrEqual(previous - 1e-9);
      expect(exit).toBeGreaterThanOrEqual(0);
      expect(exit).toBeLessThanOrEqual(1);
      previous = exit;
    }
    // Text is gone before the authenticated threshold completes.
    expect(computeScrollExit(COMPLETE_PROGRESS)).toBeGreaterThan(0.99);
    expect(computeScrollExit(COMPLETE_PROGRESS)).toBeLessThanOrEqual(1);
  });
});
