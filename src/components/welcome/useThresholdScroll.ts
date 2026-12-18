'use client';

import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import {
  COMPLETE_PROGRESS,
  LOCK_PROGRESS,
  LOCK_RELEASE_HYSTERESIS,
  MAX_FRAME_DELTA,
  SKIP_TO_TIME,
  clamp01,
  computeReveal,
  computeScrollExit,
  createTimeline,
  type TimelineHandle,
} from './timeline';

type ThresholdOptions = {
  authenticated: boolean;
  reduced: boolean;
  /** The tall, native-scroll element that gives the threshold its runway. */
  runwayRef: RefObject<HTMLDivElement | null>;
  /** The fixed stage; CSS custom properties for reveals are written here. */
  stageRef: RefObject<HTMLDivElement | null>;
  /** Opens the authentication gate immediately (e.g. arrived from /enter). */
  initialLock?: boolean;
  /** Called once when an authenticated visitor completes the scroll. */
  onComplete: () => void;
};

/**
 * The Threshold's single animation + scroll loop.
 *
 * One requestAnimationFrame loop advances the sequence clock, reads native
 * scroll progress, enforces the authentication gate and writes CSS custom
 * properties for the DOM layer. Nothing here calls setState per frame, so
 * React never re-renders while the experience is playing.
 */
export function useThresholdScroll({
  authenticated,
  reduced,
  runwayRef,
  stageRef,
  initialLock = false,
  onComplete,
}: ThresholdOptions) {
  const [timeline] = useState<TimelineHandle>(() => createTimeline(reduced));
  const [locked, setLocked] = useState(Boolean(initialLock && !authenticated));
  const lockedRef = useRef(locked);
  const forcedRef = useRef(locked);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    timeline.reduced = reduced;
  }, [reduced, timeline]);

  const setLock = useCallback((next: boolean, forced: boolean) => {
    lockedRef.current = next;
    forcedRef.current = forced;
    setLocked(next);
  }, []);

  /** Skip intro: jump to the settled composition and open the gate. */
  const requestLock = useCallback(() => {
    if (lockedRef.current) return;
    timeline.time = Math.max(timeline.time, SKIP_TO_TIME);
    setLock(true, true);
  }, [setLock, timeline]);

  /** Return to the Welcome from the gate: close it and reset scroll to the top. */
  const dismissLock = useCallback(() => {
    if (!lockedRef.current) return;
    setLock(false, false);
    // Bypass the global smooth-scroll rule and request an explicit instant
    // jump so effective scroll progress drops to zero in the same frame and
    // the gate cannot immediately reopen (nor leave residual momentum).
    const root = document.documentElement;
    const previous = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    root.style.scrollBehavior = previous;
  }, [setLock]);

  // A visitor who authenticates elsewhere must not remain behind the gate.
  useEffect(() => {
    if (authenticated && lockedRef.current) {
      setLock(false, false);
      completedRef.current = false;
    }
  }, [authenticated, setLock]);

  useEffect(() => {
    timeline.reduced = reduced;
    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      // Background tabs do not advance the sequence.
      if (document.hidden) {
        last = now;
        raf = requestAnimationFrame(tick);
        return;
      }

      const delta = Math.min(MAX_FRAME_DELTA, Math.max(0, (now - last) / 1000));
      last = now;

      if (reduced) {
        // No motion: hold the settled composition.
        timeline.time = SKIP_TO_TIME;
      } else {
        // Unbounded so the autonomous idle (slow drift, breath, reflections)
        // continues for as long as the visitor stays on the page.
        timeline.time += delta;
      }

      // Native scroll progress through the runway.
      let raw = 0;
      const runway = runwayRef.current;
      if (runway) {
        const rect = runway.getBoundingClientRect();
        const scrollable = Math.max(1, rect.height - window.innerHeight);
        raw = clamp01(-rect.top / scrollable);
      }
      timeline.raw = raw;

      // Unauthenticated visitors never pass the gate: effective progress is
      // capped so the chamber never completes its opening.
      const effective = authenticated ? raw : Math.min(raw, LOCK_PROGRESS);
      timeline.scroll = effective;

      if (!authenticated) {
        if (!forcedRef.current) {
          if (!lockedRef.current && raw >= LOCK_PROGRESS) {
            lockedRef.current = true;
            setLocked(true);
          } else if (lockedRef.current && raw < LOCK_PROGRESS - LOCK_RELEASE_HYSTERESIS) {
            lockedRef.current = false;
            setLocked(false);
          }
        }
        completedRef.current = false;
      } else if (!completedRef.current && raw >= COMPLETE_PROGRESS) {
        completedRef.current = true;
        onCompleteRef.current();
      }

      // DOM reveals + cue, written straight to CSS custom properties.
      const stage = stageRef.current;
      if (stage) {
        const reveal = computeReveal(timeline.time, reduced);
        const style = stage.style;
        style.setProperty('--oe-lockup', reveal.lockup.toFixed(3));
        style.setProperty('--oe-line1', reveal.line1.toFixed(3));
        style.setProperty('--oe-line2', reveal.line2.toFixed(3));
        style.setProperty('--oe-statement', reveal.statement.toFixed(3));
        style.setProperty('--oe-description', reveal.description.toFixed(3));
        style.setProperty('--oe-chrome', reveal.chrome.toFixed(3));
        const cue = reduced
          ? 0
          : authenticated
            ? clamp01(1 - raw / 0.14)
            : clamp01(1 - raw / 0.2);
        style.setProperty('--oe-cue', cue.toFixed(3));
        style.setProperty('--oe-exit', (reduced ? 0 : computeScrollExit(raw)).toFixed(3));
        style.setProperty('--oe-progress', raw.toFixed(4));
        style.setProperty('--oe-scroll', effective.toFixed(4));
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [authenticated, reduced, runwayRef, stageRef, timeline]);

  return { timeline, locked, requestLock, dismissLock };
}
