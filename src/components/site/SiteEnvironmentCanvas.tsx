'use client';

import { Suspense, useRef, type MutableRefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  CameraDrift,
  EnvContext,
  ReadySignal,
  RuntimeDriver,
  type EnvQuality,
  type EnvRuntime,
} from './site-environment-runtime';
import { SiteEnvironmentScene } from './SiteEnvironmentScenes';
import type { SiteEnvironmentMotion, SiteEnvironmentScene as SceneKey } from './site-environment-types';

type SiteEnvironmentCanvasProps = {
  scene: SceneKey;
  quality: EnvQuality;
  motionRef: MutableRefObject<SiteEnvironmentMotion>;
  active: boolean;
  onReady: () => void;
  onFailure: () => void;
};

/** Drops the render resolution once if sustained frame cost is too high. */
function PerfGuard() {
  const setDpr = useThree((state) => state.setDpr);
  const watched = useRef(false);
  const frames = useRef(0);
  const total = useRef(0);

  useFrame((_state, delta) => {
    if (watched.current) return;
    frames.current += 1;
    total.current += delta;
    if (frames.current >= 110) {
      watched.current = true;
      if (total.current / frames.current > 0.034) setDpr(1);
    }
  });

  return null;
}

export function SiteEnvironmentCanvas({
  scene,
  quality,
  motionRef,
  active,
  onReady,
  onFailure,
}: SiteEnvironmentCanvasProps) {
  const runtimeRef = useRef<EnvRuntime>({
    t: 0,
    intro: 0,
    scroll: motionRef.current.scroll,
    pointerX: 0,
    pointerY: 0,
    quality,
  });
  runtimeRef.current.quality = quality;

  return (
    <Canvas
      className="site-environment-canvas"
      dpr={quality === 'lite' ? 1 : [1, 1.5]}
      frameloop={active ? 'always' : 'never'}
      camera={{ fov: 32, near: 0.1, far: 60, position: [0, 0, 8.6] }}
      gl={{
        antialias: quality === 'high',
        alpha: true,
        stencil: false,
        depth: true,
        powerPreference: 'high-performance',
      }}
      style={{ pointerEvents: 'none' }}
      onCreated={({ gl }) => {
        gl.outputColorSpace = THREE.SRGBColorSpace;
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.04;
        gl.setClearColor(0x000000, 0);
        gl.domElement.addEventListener(
          'webglcontextlost',
          (event) => {
            event.preventDefault();
            onFailure();
          },
          false,
        );
      }}
    >
      <EnvContext.Provider value={runtimeRef}>
        <Suspense fallback={null}>
          <RuntimeDriver motionRef={motionRef} runtimeRef={runtimeRef} />
          <CameraDrift />
          <PerfGuard />
          <ReadySignal onReady={onReady} />
          <SiteEnvironmentScene scene={scene} quality={quality} />
        </Suspense>
      </EnvContext.Provider>
    </Canvas>
  );
}
