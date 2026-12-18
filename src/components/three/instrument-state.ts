/**
 * Shared, mutable choreography state for the homepage instrument.
 *
 * These values live outside React state so scroll and the one-time intro never
 * trigger a component re-render. The instrument is autonomous: there is no
 * pointer, cursor or hover input — only scroll progress and elapsed time.
 */
export const INSTRUMENT_STATE = {
  scroll: 0,
  intro: 0,
};
