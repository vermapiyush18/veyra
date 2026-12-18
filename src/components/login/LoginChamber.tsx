'use client';

import { Component, useEffect, useRef, useState, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import { LoginChamberPoster } from './LoginChamberPoster';
import styles from './LoginChamberCanvas.module.css';

const LoginChamberCanvas = dynamic(
  () => import('./LoginChamberCanvas').then((module) => module.LoginChamberCanvas),
  { ssr: false, loading: () => null },
);

type ChamberMode = 'pending' | '3d' | 'poster';

type ChamberBoundaryProps = {
  onError: () => void;
  children: ReactNode;
};

class ChamberBoundary extends Component<ChamberBoundaryProps, { failed: boolean }> {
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

function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

/**
 * Responsive host for the cinematic chamber.
 *
 * - Desktop: lazy-loads the WebGL scene after the page is interactive.
 * - Tablet/mobile: keeps the static architectural poster to protect controls.
 * - Reduced motion / no WebGL / context loss: poster remains, never a blank box.
 */
export function LoginChamber() {
  const [mode, setMode] = useState<ChamberMode>('pending');
  const [ready, setReady] = useState(false);
  const webglSupported = useRef<boolean | null>(null);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const desktop = window.matchMedia('(min-width: 1024px)');

    const evaluate = () => {
      if (!desktop.matches || reducedMotion.matches) {
        setMode('poster');
        setReady(false);
        return;
      }
      if (webglSupported.current === null) webglSupported.current = supportsWebGL();
      setMode(webglSupported.current ? '3d' : 'poster');
      if (!webglSupported.current) setReady(false);
    };

    evaluate();
    reducedMotion.addEventListener('change', evaluate);
    desktop.addEventListener('change', evaluate);
    return () => {
      reducedMotion.removeEventListener('change', evaluate);
      desktop.removeEventListener('change', evaluate);
    };
  }, []);

  const fallBackToPoster = () => {
    setMode('poster');
    setReady(false);
  };

  return (
    <div className={styles.stage}>
      <LoginChamberPoster className={`${styles.poster} ${ready ? styles.posterHidden : ''}`} />

      {mode === '3d' && (
        <ChamberBoundary onError={fallBackToPoster}>
          <div className={`${styles.canvasLayer} ${ready ? styles.canvasLayerReady : ''}`}>
            <LoginChamberCanvas
              onReady={() => setReady(true)}
              onFailure={fallBackToPoster}
            />
          </div>
        </ChamberBoundary>
      )}

      <div className={styles.vignette} aria-hidden="true" />
    </div>
  );
}
