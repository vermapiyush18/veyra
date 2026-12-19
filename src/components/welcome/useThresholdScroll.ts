'use client';

import { useEffect, useRef, useState, type RefObject } from 'react';
import {
  COMPLETE_PROGRESS,
  MAX_FRAME_DELTA,
  SKIP_TO_TIME,
  clamp01,
  computeReveal,
  computeScrollExit,
  createTimeline,
  type TimelineHandle,
} from './timeline';

type ThresholdOptions = {
  reduced: boolean;
  /** The tall, native-scroll element that gives the threshold its runway. */
  runwayRef: RefObject<HTMLDivElement | null>;
  /** The fixed stage; CSS custom properties for reveals are written here. */
  stageRef: RefObject<HTMLDivElement | null>;
  /** Called once when the visitor completes the scroll threshold. */
  onComplete: () => void;
};

/**
 * The Threshold's single animation + scroll loop.
 *
 * One requestAnimationFrame loop advances the sequence clock, reads native
 * scroll progress and writes CSS custom properties for the DOM layer. Nothing
 * here calls setState per frame, so React never re-renders while the
 * experience is playing.
 */
export function useThresholdScroll({
  reduced,
  runwayRef,
  stageRef,
  onComplete,
}: ThresholdOptions) {
  const [timeline] = useState<TimelineHandle>(() => createTimeline(reduced));
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    timeline.reduced = reduced;
  }, [reduced, timeline]);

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
      timeline.scroll = raw;

      if (!completedRef.current && raw >= COMPLETE_PROGRESS) {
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
        const cue = reduced ? 0 : clamp01(1 - raw / 0.14);
        style.setProperty('--oe-cue', cue.toFixed(3));
        style.setProperty('--oe-exit', (reduced ? 0 : computeScrollExit(raw)).toFixed(3));
        style.setProperty('--oe-progress', raw.toFixed(4));
        style.setProperty('--oe-scroll', raw.toFixed(4));
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduced, runwayRef, stageRef, timeline]);

  return { timeline };
}
