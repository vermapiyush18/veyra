'use client';

import { useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Lightformer, PerformanceMonitor } from '@react-three/drei';
import * as THREE from 'three';
import type { TimelineHandle } from './timeline';
import { EngineEnvironment } from './three/EngineEnvironment';
import { EngineLighting, type EngineLightRefs } from './three/EngineLighting';
import { EngineRig } from './three/EngineRig';
import { EngineSculpture } from './three/EngineSculpture';

/**
 * WebGL host for The Origin Engine. Loaded lazily (client-only) by
 * WelcomeScene; renders a single self-contained chamber with an offline
 * procedural environment map (no external HDRIs or textures).
 */

type OriginEngineProps = {
  timeline: TimelineHandle;
  /** False when the tab is hidden; freezes the render loop entirely. */
  active: boolean;
  /** Compact device profile: lower DPR cap and environment resolution. */
  mobile: boolean;
  onReady?: () => void;
  onFailure?: () => void;
};

export function OriginEngine({
  timeline,
  active,
  mobile,
  onReady,
  onFailure,
}: OriginEngineProps) {
  const [dprCap, setDprCap] = useState(() => {
    const device = typeof window === 'undefined' ? 1 : window.devicePixelRatio || 1;
    const ceiling = mobile ? 1.25 : 1.75;
    return Math.min(ceiling, Math.max(1, device));
  });

  const keyRef = useRef<THREE.DirectionalLight | null>(null);
  const rimRef = useRef<THREE.DirectionalLight | null>(null);
  const violetRef = useRef<THREE.DirectionalLight | null>(null);
  const roseRef = useRef<THREE.DirectionalLight | null>(null);
  const hemiRef = useRef<THREE.HemisphereLight | null>(null);
  const lightRefs: EngineLightRefs = {
    key: keyRef,
    rim: rimRef,
    violet: violetRef,
    rose: roseRef,
    hemi: hemiRef,
  };

  return (
    <Canvas
      className="oe-canvas"
      dpr={dprCap}
      frameloop={active ? 'always' : 'never'}
      camera={{ fov: 30, near: 0.1, far: 90, position: [0, -1.2, 16] }}
      gl={{
        antialias: true,
        alpha: false,
        stencil: false,
        powerPreference: 'high-performance',
      }}
      onCreated={({ gl }) => {
        gl.outputColorSpace = THREE.SRGBColorSpace;
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 0.82;
        gl.setClearColor('#070A0A', 1);
        gl.domElement.addEventListener(
          'webglcontextlost',
          (event) => {
            event.preventDefault();
            onFailure?.();
          },
          false,
        );
      }}
    >
      <color attach="background" args={['#070A0A']} />
      <fogExp2 attach="fog" args={['#070A0A', 0.03]} />

      <EngineLighting refs={lightRefs} />

      {/* Offline studio environment: softboxes and strips painted once into a
          cube map. Rotating it slowly in EngineRig keeps reflections alive. */}
      <Environment resolution={mobile ? 128 : 256} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.8}
          position={[4.6, 4.4, 5.2]}
          scale={[6, 7, 1]}
          color="#F5EFE1"
        />
        <Lightformer
          form="rect"
          intensity={4.2}
          position={[1.4, 5.8, 2.2]}
          scale={[0.65, 6, 1]}
          color="#FFF8EC"
        />
        <Lightformer
          form="rect"
          intensity={2.4}
          position={[-6, 2.4, -1.2]}
          scale={[1.4, 7, 1]}
          color="#82DDF0"
        />
        <Lightformer
          form="rect"
          intensity={1.7}
          position={[0, -3.6, 4.2]}
          scale={[5, 1.2, 1]}
          color="#20B89A"
        />
        <Lightformer
          form="rect"
          intensity={1.05}
          position={[-5.2, 0.2, 4]}
          scale={[2.6, 5, 1]}
          color="#6250A6"
        />
        <Lightformer
          form="rect"
          intensity={0.8}
          position={[6, -1.2, 3.2]}
          scale={[1.8, 3.6, 1]}
          color="#B96D91"
        />
        <Lightformer
          form="rect"
          intensity={1.15}
          position={[0, 6.2, -4.2]}
          scale={[8, 2, 1]}
          color="#E9E2D6"
        />
        <Lightformer
          form="ring"
          intensity={0.9}
          position={[0, -5.4, 0]}
          scale={6}
          color="#D6C6A3"
        />
      </Environment>

      <EngineEnvironment timeline={timeline} />
      <EngineSculpture timeline={timeline} />
      <EngineRig timeline={timeline} lightRefs={lightRefs} onReady={onReady} />

      <PerformanceMonitor onDecline={() => setDprCap(1)} />
    </Canvas>
  );
}
