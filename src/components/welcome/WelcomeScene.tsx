'use client';

import { Component, useEffect, useRef, useState, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import { cn } from '@/lib/utils';
import type { TimelineHandle } from './timeline';
import { WelcomePoster } from './WelcomePoster';

const OriginEngine = dynamic(
  () => import('./OriginEngine').then((module) => module.OriginEngine),
  { ssr: false },
);

function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: false });
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

/** Contains any unexpected WebGL/R3F render failure to a poster fallback. */
class SceneBoundary extends Component<
  { onError: () => void; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

type WelcomeSceneProps = {
  timeline: TimelineHandle;
  /** Visibility flag: the render loop freezes while the tab is hidden. */
  active: boolean;
  reduced: boolean;
};

/**
 * Lazy 3D host with a complete poster fallback.
 *
 * The poster is always rendered underneath. The WebGL engine mounts only after
 * first paint, only when WebGL is available and only when motion is welcome.
 * Once its first frame is rendered it cross-fades in over the poster; a WebGL
 * context loss or render error drops back to the poster.
 */
export function WelcomeScene({ timeline, active, reduced }: WelcomeSceneProps) {
  const [capable, setCapable] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [mobile, setMobile] = useState(false);
  const blockedRef = useRef(false);

  useEffect(() => {
    blockedRef.current = blocked;
  }, [blocked]);

  useEffect(() => {
    if (reduced) {
      setCapable(false);
      return;
    }
    if (blockedRef.current) return;

    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (connection?.saveData || !supportsWebGL()) {
      setBlocked(true);
      setCapable(false);
      return;
    }

    setMobile(window.innerWidth < 768 || (navigator.hardwareConcurrency ?? 8) <= 4);

    let idleId: number | undefined;
    let timeoutId: number | undefined;
    const mount = () => setCapable(true);
    if (typeof window.requestIdleCallback === 'function') {
      idleId = window.requestIdleCallback(mount, { timeout: 700 });
    } else {
      timeoutId = window.setTimeout(mount, 180);
    }
    return () => {
      if (idleId !== undefined && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId);
      }
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
    };
  }, [reduced]);

  const engineVisible = capable && !failed && !blocked && !reduced;
  const showPoster = !(ready && engineVisible);

  return (
    <div className="oe-scene" aria-hidden="true">
      <WelcomePoster className={cn('oe-scene-poster', !showPoster && 'is-hidden')} />
      {engineVisible && (
        <div className={cn('oe-canvas-wrap', ready && 'is-ready')}>
          <SceneBoundary
            onError={() => {
              setFailed(true);
              setReady(false);
            }}
          >
            <OriginEngine
              timeline={timeline}
              active={active}
              mobile={mobile}
              onReady={() => setReady(true)}
              onFailure={() => {
                setFailed(true);
                setReady(false);
              }}
            />
          </SceneBoundary>
        </div>
      )}
    </div>
  );
}
