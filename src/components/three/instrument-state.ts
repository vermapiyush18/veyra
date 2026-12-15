/**
 * Shared, mutable inspection state for the homepage instrument.
 *
 * These values are deliberately outside React state: pointer movement and
 * scroll must never trigger a component re-render. The stage writes, the R3F
 * scene reads inside useFrame and damps toward the target.
 */
export const INSTRUMENT_STATE = {
  pointer: { x: 0, y: 0 },
  inspecting: false,
  scroll: 0,
  intro: 0,
};
