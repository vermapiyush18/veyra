'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useThresholdScroll } from './useThresholdScroll';
import { WelcomeFooter } from './WelcomeFooter';
import { WelcomeHeader } from './WelcomeHeader';
import { WelcomeLock } from './WelcomeLock';
import { WelcomeScene } from './WelcomeScene';
import { WelcomeTypography } from './WelcomeTypography';
import './welcome.css';

type WelcomeExperienceProps = {
  /** Server-verified session. Decides the header chrome and whether the gate applies. */
  authenticated: boolean;
  /** Sanitised public destination to open when the threshold is crossed. */
  next?: string;
  /** Arrived here because a gated route required authentication. */
  authRequired?: boolean;
};

/**
 * THE ORIGIN ENGINE — Welcome orchestration.
 *
 * The real homepage is never mounted here: this is a standalone cinematic
 * chamber. A tall native-scroll runway drives the sequence through its phases
 * and opens the architecture. Unauthenticated visitors are held at the
 * authentication gate; authenticated visitors cross directly into the site
 * through `/enter`, which verifies the session and sets the session-scoped
 * gateway cookie before redirecting to the real homepage.
 */
export function WelcomeExperience({
  authenticated,
  next = '/',
  authRequired = false,
}: WelcomeExperienceProps) {
  const runwayRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const navigatingRef = useRef(false);
  const [reduced, setReduced] = useState(false);
  const [visible, setVisible] = useState(true);

  const destination = next.startsWith('/') && !next.startsWith('//') ? next : '/';
  const enterHref = `/enter?next=${encodeURIComponent(destination)}`;
  const welcomeReturn = destination === '/' ? '/welcome' : `/welcome?next=${encodeURIComponent(destination)}`;
  const signInHref = `/login?next=${encodeURIComponent(welcomeReturn)}`;
  const signUpHref = `/login?mode=signup&next=${encodeURIComponent(welcomeReturn)}`;

  const enterSite = useCallback(() => {
    if (!authenticated || navigatingRef.current) return;
    navigatingRef.current = true;
    // Full navigation through /enter verifies the session, sets the
    // session-scoped gateway cookie and opens the real homepage directly.
    window.location.replace(enterHref);
  }, [authenticated, enterHref]);

  const { timeline, locked, requestLock, dismissLock } = useThresholdScroll({
    authenticated,
    reduced,
    runwayRef,
    stageRef,
    initialLock: authRequired && !authenticated,
    onComplete: enterSite,
  });

  // Respect the operating system's reduced-motion preference.
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  // Freeze the WebGL render loop while the tab is hidden.
  useEffect(() => {
    const sync = () => setVisible(!document.hidden);
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => document.removeEventListener('visibilitychange', sync);
  }, []);

  const handleReturn = useCallback(() => {
    dismissLock();
    // Clear the "auth required" marker so a refresh does not reopen the gate.
    const url = new URL(window.location.href);
    if (url.searchParams.has('auth')) {
      url.searchParams.delete('auth');
      window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`);
    }
  }, [dismissLock]);

  const handleHeaderAction = useCallback(() => {
    if (authenticated) enterSite();
    else requestLock();
  }, [authenticated, enterSite, requestLock]);

  return (
    <main className={`oe-root${reduced ? ' oe-reduced' : ''}`}>
      <div ref={stageRef} className="oe-stage">
        <WelcomeScene timeline={timeline} active={visible && !reduced} reduced={reduced} />
        <div className="oe-atmosphere" aria-hidden="true" />

        <WelcomeHeader
          authenticated={authenticated}
          signInHref={signInHref}
          signUpHref={signUpHref}
          onSkipIntro={requestLock}
          onEnter={handleHeaderAction}
        />

        <WelcomeTypography />
        <WelcomeFooter authenticated={authenticated} />

        {!authenticated && locked && (
          <WelcomeLock signInHref={signInHref} signUpHref={signUpHref} onReturn={handleReturn} />
        )}
      </div>

      {/* The only scrolling element: native wheel, touch and keyboard. */}
      <div ref={runwayRef} className="oe-runway" aria-hidden="true" />
    </main>
  );
}
