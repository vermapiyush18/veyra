'use client';

import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import { useReducedMotion } from 'framer-motion';
import { Box, Expand, LoaderCircle, RotateCcw } from 'lucide-react';
import type { TeamModelSettings } from '@/lib/types';

const TeamModelScene = dynamic(() => import('./TeamModelScene'), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center gap-3 text-sm text-hearth-muted">
      <LoaderCircle className="h-4 w-4 animate-spin text-hearth-clay" aria-hidden />
      Preparing 3D profile…
    </div>
  ),
});

class ModelErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return (
        <div className="flex h-full w-full flex-col items-center justify-center gap-3 px-8 text-center">
          <Box className="h-7 w-7 text-hearth-clay" aria-hidden />
          <p className="font-hearth-display text-lg text-hearth-ink">3D preview unavailable</p>
          <p className="max-w-sm text-sm leading-relaxed text-hearth-muted">
            The published model could not be loaded on this device. The rest of the profile remains available below.
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

export function TeamModelViewer({
  src,
  name,
  settings,
}: {
  src: string | null;
  name: string;
  settings: TeamModelSettings;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [shouldLoad, setShouldLoad] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const reduced = useReducedMotion();
  const viewerSettings = { ...settings, autoRotate: reduced ? false : settings.autoRotate };

  useEffect(() => {
    if (!src || shouldLoad) return;
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: '200px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [src, shouldLoad]);

  useEffect(() => {
    const update = () => setFullscreen(document.fullscreenElement === containerRef.current);
    document.addEventListener('fullscreenchange', update);
    return () => document.removeEventListener('fullscreenchange', update);
  }, []);

  const toggleFullscreen = useCallback(() => {
    const node = containerRef.current;
    if (!node) return;
    if (document.fullscreenElement === node) {
      void document.exitFullscreen?.();
    } else {
      void node.requestFullscreen?.();
    }
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative aspect-[4/3] w-full overflow-hidden rounded-hearth border border-hearth-line bg-hearth-deep"
      aria-label={`Interactive 3D profile for ${name}`}
    >
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_35%_30%,rgba(118,85,139,0.18),transparent_45%),radial-gradient(circle_at_70%_35%,rgba(49,91,89,0.16),transparent_42%),radial-gradient(circle_at_55%_75%,rgba(180,123,145,0.14),transparent_50%)]"
        aria-hidden
      />
      {!src ? (
        <div className="flex h-full w-full flex-col items-center justify-center gap-3 px-8 text-center">
          <Box className="h-7 w-7 text-hearth-muted-2" aria-hidden />
          <p className="font-hearth-display text-lg text-hearth-ink">No 3D profile published</p>
          <p className="max-w-sm text-sm leading-relaxed text-hearth-muted">
            This profile is available in text and imagery only. No interactive model has been approved for publication.
          </p>
        </div>
      ) : !shouldLoad ? (
        <div className="flex h-full w-full flex-col items-center justify-center gap-5 px-8 text-center">
          <Box className="h-8 w-8 text-hearth-clay" aria-hidden />
          <div>
            <p className="font-hearth-display text-xl text-hearth-ink">Interactive 3D profile</p>
            <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-hearth-muted">
              The model loads only when this panel comes into view and stays on the device after that.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShouldLoad(true)}
            className="h-btn h-btn-secondary h-btn-sm"
          >
            Load 3D profile
          </button>
        </div>
      ) : (
        <ModelErrorBoundary>
          <TeamModelScene key={resetKey} src={src} settings={viewerSettings} />
        </ModelErrorBoundary>
      )}

      {src && shouldLoad && (
        <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
          <button
            type="button"
            onClick={() => setResetKey((value) => value + 1)}
            aria-label="Reset 3D view"
            className="h-icon-btn h-10 w-10 bg-hearth-deep/80"
          >
            <RotateCcw className="h-4 w-4" aria-hidden />
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={fullscreen ? 'Exit fullscreen 3D view' : 'Enter fullscreen 3D view'}
            className="h-icon-btn h-10 w-10 bg-hearth-deep/80"
          >
            <Expand className="h-4 w-4" aria-hidden />
          </button>
        </div>
      )}
    </div>
  );
}
