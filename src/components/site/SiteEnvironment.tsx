'use client';

import {
  Component,
  useEffect,
  useRef,
  useState,
  type MutableRefObject,
  type ReactNode,
} from 'react';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { SiteEnvironmentPoster } from './SiteEnvironmentPoster';
import type { EnvQuality } from './site-environment-runtime';
import {
  resolveSiteScene,
  SITE_ENVIRONMENT_META,
  type SiteEnvironmentMotion,
  type SiteEnvironmentScene as SceneKey,
} from './site-environment-types';

const SiteEnvironmentCanvas = dynamic(
  () => import('./SiteEnvironmentCanvas').then((module) => module.SiteEnvironmentCanvas),
  { ssr: false, loading: () => null },
);

class EnvironmentBoundary extends Component<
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

function qualityForViewport(): EnvQuality {
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const nav = navigator as Navigator & { deviceMemory?: number };
  const memory = nav.deviceMemory ?? 8;
  const cores = navigator.hardwareConcurrency ?? 8;
  return coarse || window.innerWidth < 768 || memory <= 4 || cores <= 4 ? 'lite' : 'high';
}

type EnvironmentHostProps = { scene: SceneKey };

function EnvironmentHost({ scene }: EnvironmentHostProps) {
  const meta = SITE_ENVIRONMENT_META[scene];
  const hostRef = useRef<HTMLDivElement>(null);
  const motionRef = useRef<SiteEnvironmentMotion>({ scroll: 0, pointerX: 0, pointerY: 0 });
  const webglRef = useRef<boolean | null>(null);
  const [quality, setQuality] = useState<EnvQuality>('high');
  const [canRender, setCanRender] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [active, setActive] = useState(true);

  // Capability + preference detection. Never throws away the poster.
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const coarse = window.matchMedia('(pointer: coarse)');
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;

    const checkWebGL = () => {
      if (webglRef.current === null) webglRef.current = supportsWebGL();
      return webglRef.current;
    };

    const evaluate = () => {
      setQuality(qualityForViewport());
      const allowed = !reduced.matches && !connection?.saveData && checkWebGL();
      setCanRender(allowed);
      if (!allowed) {
        setEnabled(false);
        setReady(false);
      }
    };

    const evaluateQuality = () => setQuality(qualityForViewport());

    evaluate();
    reduced.addEventListener('change', evaluate);
    coarse.addEventListener('change', evaluate);
    window.addEventListener('resize', evaluateQuality, { passive: true });
    return () => {
      reduced.removeEventListener('change', evaluate);
      coarse.removeEventListener('change', evaluate);
      window.removeEventListener('resize', evaluateQuality);
    };
  }, []);

  // Lazy WebGL activation after the page is interactive. Also acts as a clean
  // unmount path if reduced motion is switched on mid-session.
  useEffect(() => {
    if (!canRender || failed) {
      setEnabled(false);
      setReady(false);
      return;
    }
    if (enabled) return;
    let cancelled = false;
    const start = () => {
      if (!cancelled) setEnabled(true);
    };
    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(start, { timeout: 1400 })
      : window.setTimeout(start, 500);
    return () => {
      cancelled = true;
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
    };
  }, [canRender, failed, enabled]);

  // Pause the scene whenever the tab is hidden or the host is offscreen.
  useEffect(() => {
    const node = hostRef.current;
    if (!node) return;
    let intersecting = true;
    const update = () => setActive(intersecting && document.visibilityState === 'visible');
    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              intersecting = Boolean(entries[0]?.isIntersecting);
              update();
            },
            { rootMargin: '140px 0px' },
          )
        : null;
    observer?.observe(node);
    document.addEventListener('visibilitychange', update);
    update();
    return () => {
      observer?.disconnect();
      document.removeEventListener('visibilitychange', update);
    };
  }, []);

  // Page progress is scoped to the actual .site-page journey and written to a
  // shared ref; the render loop damps it so scrolling never causes re-renders.
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const root = host.closest('.veyra-site')?.querySelector<HTMLElement>('.site-page') ?? null;
    let frame = 0;

    const update = () => {
      frame = 0;
      const rect = root?.getBoundingClientRect();
      if (!rect) {
        motionRef.current.scroll = 0;
        return;
      }
      const total = Math.max(1, root!.offsetHeight - window.innerHeight);
      motionRef.current.scroll = Math.min(1, Math.max(0, -rect.top / total));
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    const resizeObserver = typeof ResizeObserver !== 'undefined' && root ? new ResizeObserver(schedule) : null;
    if (root) resizeObserver?.observe(root);
    document.fonts?.ready.then(schedule).catch(() => undefined);

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      resizeObserver?.disconnect();
    };
  }, []);

  // Subtle pointer parallax, fine pointers only. It never blocks interaction.
  useEffect(() => {
    if (!enabled || failed) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    let frame = 0;
    let nextX = 0;
    let nextY = 0;
    const paint = () => {
      frame = 0;
      motionRef.current.pointerX = nextX;
      motionRef.current.pointerY = nextY;
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      nextX = (event.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      nextY = (event.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      if (!frame) frame = window.requestAnimationFrame(paint);
    };
    const reset = () => {
      nextX = 0;
      nextY = 0;
      if (!frame) frame = window.requestAnimationFrame(paint);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', reset);
    window.addEventListener('blur', reset);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', reset);
      window.removeEventListener('blur', reset);
    };
  }, [enabled, failed]);

  const fallBack = () => {
    setFailed(true);
    setEnabled(false);
    setReady(false);
  };

  const render3d = enabled && canRender && !failed;

  return (
    <div
      ref={hostRef}
      className="site-environment"
      data-scene={scene}
      data-anchor={meta.anchor}
      data-ready={ready && render3d ? 'true' : 'false'}
      data-mode={render3d ? '3d' : 'poster'}
      aria-hidden="true"
    >
      <div className="site-environment-poster">
        <SiteEnvironmentPoster scene={scene} />
      </div>
      {render3d && (
        <EnvironmentBoundary onError={fallBack}>
          <div className="site-environment-canvas-layer">
            <SiteEnvironmentCanvas
              scene={scene}
              quality={quality}
              motionRef={motionRef as MutableRefObject<SiteEnvironmentMotion>}
              active={active}
              onReady={() => setReady(true)}
              onFailure={fallBack}
            />
          </div>
        </EnvironmentBoundary>
      )}
      <div className="site-environment-vignette" />
    </div>
  );
}

/**
 * Public-site cinematic environment host.
 *
 * The homepage keeps its own approved instrument stage and resolves to null;
 * every other public route gets one persistent, route-specific 3D scene layer.
 * An explicit `scene` override is available for the root 404 boundary.
 */
export function SiteEnvironment({ scene: forcedScene }: { scene?: SceneKey }) {
  const pathname = usePathname();
  const [domNotFound, setDomNotFound] = useState(false);

  // Route-level not-found boundaries keep the requested URL as the pathname,
  // so a stale detail-route heuristic could otherwise pick the wrong scene.
  // The 404 marker in the rendered page is the authoritative signal.
  useEffect(() => {
    if (forcedScene) return;
    const check = () => setDomNotFound(Boolean(document.querySelector('.site-page[data-page="not-found"]')));
    check();
    if (typeof MutationObserver === 'undefined') return;
    const observer = new MutationObserver(check);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [pathname, forcedScene]);

  const scene = forcedScene ?? (domNotFound ? 'not-found' : resolveSiteScene(pathname));
  if (!scene) return null;
  return <EnvironmentHost key={scene} scene={scene} />;
}
