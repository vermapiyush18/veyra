'use client';

import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import { useReducedMotion } from 'framer-motion';
import { Box, Expand, LoaderCircle, RotateCcw } from 'lucide-react';
import type { TeamModelSettings } from '@/lib/types';

const TeamModelScene = dynamic(() => import('./TeamModelScene'), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center gap-3 text-sm text-chrome-400">
      <LoaderCircle className="h-4 w-4 animate-spin text-electric-300" aria-hidden />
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
          <Box className="h-7 w-7 text-electric-300" aria-hidden />
          <p className="font-display text-lg text-white">3D preview unavailable</p>
          <p className="max-w-sm text-sm leading-relaxed text-chrome-400">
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
      className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-white/[0.08] bg-[#070a0f]"
      aria-label={`Interactive 3D profile for ${name}`}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(77,163,255,0.12),transparent_55%)]" aria-hidden />
      {!src ? (
        <div className="flex h-full w-full flex-col items-center justify-center gap-3 px-8 text-center">
          <Box className="h-7 w-7 text-chrome-500" aria-hidden />
          <p className="font-display text-lg text-white">No 3D profile published</p>
          <p className="max-w-sm text-sm leading-relaxed text-chrome-400">
            This profile is available in text and imagery only. No interactive model has been approved for publication.
          </p>
        </div>
      ) : !shouldLoad ? (
        <div className="flex h-full w-full flex-col items-center justify-center gap-5 px-8 text-center">
          <Box className="h-8 w-8 text-electric-300" aria-hidden />
          <div>
            <p className="font-display text-xl text-white">Interactive 3D profile</p>
            <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-chrome-400">
              The model loads only when this panel comes into view and stays on the device after that.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShouldLoad(true)}
            className="rounded-full border border-electric-400/30 bg-electric-400/[0.06] px-5 py-2.5 text-xs uppercase tracking-[0.14em] text-electric-200 transition-colors hover:border-electric-400/60 hover:text-white"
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
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-ink-950/80 text-chrome-200 backdrop-blur transition-colors hover:border-white/30 hover:text-white"
          >
            <RotateCcw className="h-4 w-4" aria-hidden />
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={fullscreen ? 'Exit fullscreen 3D view' : 'Enter fullscreen 3D view'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-ink-950/80 text-chrome-200 backdrop-blur transition-colors hover:border-white/30 hover:text-white"
          >
            <Expand className="h-4 w-4" aria-hidden />
          </button>
        </div>
      )}
    </div>
  );
}
