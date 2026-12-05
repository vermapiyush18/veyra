'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';

const CrystalScene = dynamic(() => import('./CrystalScene'), { ssr: false, loading: () => <CrystalFallback /> });

function CrystalFallback() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div className="absolute right-[8%] top-[18%] h-[38vmin] w-[38vmin] animate-float rounded-[28%] bg-gradient-to-br from-white/80 via-chrome-400/40 to-electric-500/20 opacity-70 blur-[1px] [clip-path:polygon(50%_0%,100%_26%,84%_84%,26%_100%,0%_38%)]" />
      <div className="absolute bottom-[14%] left-[9%] h-[26vmin] w-[26vmin] rotate-12 animate-[float_9s_ease-in-out_infinite] bg-gradient-to-br from-violet-300/60 to-electric-500/10 opacity-60 [clip-path:polygon(50%_0%,100%_38%,72%_100%,12%_82%,0%_28%)]" />
      <div className="absolute left-[52%] top-[9%] h-[12vmin] w-[12vmin] animate-[float_11s_ease-in-out_infinite] bg-gradient-to-br from-white/70 to-chrome-300/10 [clip-path:polygon(50%_0%,100%_50%,50%_100%,0%_50%)]" />
    </div>
  );
}

function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

export function CrystalHero() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (media.matches || !supportsWebGL()) return;

    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(() => setEnabled(true), { timeout: 1200 })
      : window.setTimeout(() => setEnabled(true), 400);

    const onPreferenceChange = (event: MediaQueryListEvent) => {
      if (event.matches) setEnabled(false);
      else if (supportsWebGL()) setEnabled(true);
    };
    media.addEventListener('change', onPreferenceChange);

    return () => {
      media.removeEventListener('change', onPreferenceChange);
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
    };
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      <div className="hero-vignette absolute inset-0" />
      <CrystalFallback />
      {enabled && (
        <div className="absolute inset-0">
          <CrystalScene />
        </div>
      )}
    </div>
  );
}
