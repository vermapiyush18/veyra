'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useThresholdScroll } from './useThresholdScroll';
import { WelcomeFooter } from './WelcomeFooter';
import { WelcomeHeader } from './WelcomeHeader';
import { WelcomeScene } from './WelcomeScene';
import { WelcomeTypography } from './WelcomeTypography';
import './welcome.css';

type WelcomeExperienceProps = {
  /** Server-verified session. Kept for UI chrome decisions. */
  authenticated: boolean;
};

/**
 * THE ORIGIN ENGINE — Welcome orchestration.
 *
 * A tall native-scroll runway drives the sequence through its phases. As the
 * visitor scrolls, the sculpture moves closer, the gate opens, and the page
 * fades into /home. There is no login gate on this page.
 */
export function WelcomeExperience({ authenticated }: WelcomeExperienceProps) {
  const router = useRouter();
  const runwayRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const navigatingRef = useRef(false);
  const [reduced, setReduced] = useState(false);
  const [visible, setVisible] = useState(true);
  const [leaving, setLeaving] = useState(false);

  const goHome = useCallback(() => {
    if (navigatingRef.current) return;
    navigatingRef.current = true;
    setLeaving(true);
    window.setTimeout(() => {
      router.push('/home');
    }, 720);
  }, [router]);

  const { timeline } = useThresholdScroll({
    reduced,
    runwayRef,
    stageRef,
    onComplete: goHome,
  });

  const handleEnter = useCallback(() => {
    timeline.time = Math.max(timeline.time, 9.3);
    goHome();
  }, [goHome, timeline]);

  // Respect the operating system's reduced-motion preference.
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    router.prefetch('/home');
  }, [router]);

  // Freeze the WebGL render loop while the tab is hidden.
  useEffect(() => {
    const sync = () => setVisible(!document.hidden);
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => document.removeEventListener('visibilitychange', sync);
  }, []);

  return (
    <main className={`oe-root${reduced ? ' oe-reduced' : ''}${leaving ? ' is-leaving' : ''}`}>
      <div ref={stageRef} className="oe-stage">
        <WelcomeScene timeline={timeline} active={visible && !reduced && !leaving} reduced={reduced} />
        <div className="oe-atmosphere" aria-hidden="true" />

        <WelcomeHeader
          authenticated={authenticated}
          onSkipIntro={goHome}
          onEnter={handleEnter}
        />

        <WelcomeTypography />
        <WelcomeFooter authenticated={authenticated} />
        <div className="oe-leave-fade" aria-hidden="true" />
      </div>

      {/* The only scrolling element: native wheel, touch and keyboard. */}
      <div ref={runwayRef} className="oe-runway" aria-hidden="true" />
    </main>
  );
}
