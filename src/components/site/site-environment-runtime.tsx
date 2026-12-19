'use client';

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type MutableRefObject,
  type ReactNode,
} from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import type { SiteEnvironmentMotion } from './site-environment-types';

export type EnvQuality = 'high' | 'lite';

export type EnvRuntime = {
  /** Smoothed elapsed seconds since the scene mounted. */
  t: number;
  /** Eased entrance, 0 → 1. */
  intro: number;
  /** Smoothed page scroll progress, 0 → 1. */
  scroll: number;
  /** Smoothed pointer parallax, -1 → 1. */
  pointerX: number;
  pointerY: number;
  quality: EnvQuality;
};

export type EnvRuntimeRef = MutableRefObject<EnvRuntime>;

export const EnvContext = createContext<EnvRuntimeRef | null>(null);

export function useEnvRef(): EnvRuntimeRef {
  const ref = useContext(EnvContext);
  if (!ref) throw new Error('Site environment scene must render inside SiteEnvironmentCanvas');
  return ref;
}

export function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

export function smoothstep(edge0: number, edge1: number, value: number): number {
  const x = clamp01((value - edge0) / (edge1 - edge0));
  return x * x * (3 - 2 * x);
}

export function easeOutCubic(value: number): number {
  const x = clamp01(value);
  return 1 - Math.pow(1 - x, 3);
}

/** Staggered reveal helper driven by the runtime intro value. */
export function reveal(intro: number, delay: number): number {
  if (delay <= 0) return easeOutCubic(intro);
  return easeOutCubic(clamp01((intro - delay) / Math.max(0.001, 1 - delay)));
}

export function RuntimeDriver({
  motionRef,
  runtimeRef,
}: {
  motionRef: MutableRefObject<SiteEnvironmentMotion>;
  runtimeRef: EnvRuntimeRef;
}) {
  useFrame((_state, delta) => {
    const dt = Math.min(Math.max(delta, 0.001), 0.05);
    const runtime = runtimeRef.current;
    runtime.t += dt;
    runtime.intro = THREE.MathUtils.damp(runtime.intro, 1, 1.05, dt);
    runtime.scroll = THREE.MathUtils.damp(runtime.scroll, motionRef.current.scroll, 2.6, dt);
    runtime.pointerX = THREE.MathUtils.damp(runtime.pointerX, motionRef.current.pointerX, 1.8, dt);
    runtime.pointerY = THREE.MathUtils.damp(runtime.pointerY, motionRef.current.pointerY, 1.8, dt);
  });
  return null;
}

export function ReadySignal({ onReady }: { onReady: () => void }) {
  const frames = useRef(0);
  const fired = useRef(false);
  useFrame(() => {
    if (fired.current) return;
    frames.current += 1;
    if (frames.current >= 2) {
      fired.current = true;
      onReady();
    }
  });
  return null;
}

/**
 * Very small autonomous camera drift plus a restrained pointer parallax. The
 * scene is alive without any pointer input; the pointer only adds a little
 * depth on fine-pointer devices.
 */
export function CameraDrift() {
  const envRef = useEnvRef();
  useFrame((state, delta) => {
    const dt = Math.min(Math.max(delta, 0.001), 0.05);
    const runtime = envRef.current;
    const idle = runtime.intro;
    const targetX = runtime.pointerX * 0.2 + Math.sin(runtime.t * 0.09) * 0.1 * idle;
    const targetY = -runtime.pointerY * 0.11 + Math.sin(runtime.t * 0.13 + 0.7) * 0.06 * idle;
    state.camera.position.x = THREE.MathUtils.damp(state.camera.position.x, targetX, 1.7, dt);
    state.camera.position.y = THREE.MathUtils.damp(state.camera.position.y, targetY, 1.7, dt);
    state.camera.lookAt(0, 0, 0);
  });
  return null;
}

/**
 * Anchors the composition in the editorial negative space on desktop and
 * re-centres it as an atmospheric layer on narrow / portrait viewports.
 */
export function StageAnchor({
  anchor,
  children,
}: {
  anchor: 'left' | 'right';
  children: ReactNode;
}) {
  const size = useThree((state) => state.size);
  const aspect = size.width / Math.max(1, size.height);
  const portrait = aspect < 0.82;
  const direction = anchor === 'right' ? 1 : -1;
  const compact = aspect < 1.2;
  const x = portrait ? direction * 0.32 : direction * 2.05 * (compact ? 0.72 : 1);
  const y = portrait ? 0.72 : compact ? 0.26 : 0.16;
  const scale = portrait ? 0.66 : compact ? 0.84 : 1;
  return (
    <group position={[x, y, 0]} scale={scale}>
      {children}
    </group>
  );
}

export function EnvLights({
  accent,
  accent2,
  quality,
  keyColor = '#f3ecdf',
}: {
  accent: string;
  accent2: string;
  quality: EnvQuality;
  keyColor?: string;
}) {
  const lite = quality === 'lite';
  return (
    <>
      <ambientLight intensity={0.48} color="#cfe0dc" />
      <directionalLight position={[4.5, 5.5, 6]} intensity={lite ? 2.1 : 2.8} color={keyColor} />
      <directionalLight position={[-5, 2.5, -2.5]} intensity={lite ? 1.4 : 2.1} color={accent2} />
      <pointLight position={[3.2, -1.8, 4]} intensity={lite ? 6 : 10} distance={14} color={accent} />
      {!lite && <pointLight position={[-2.4, 2.8, 3.2]} intensity={5} distance={12} color={accent} />}
      <Environment resolution={lite ? 32 : 64} frames={1}>
        <Lightformer form="rect" intensity={3.4} color="#f5efe2" position={[0, 5, 4]} scale={[9, 3, 1]} />
        <Lightformer form="rect" intensity={2.4} color={accent} position={[5, 0, 1]} scale={[2, 7, 1]} />
        <Lightformer form="rect" intensity={1.8} color={accent2} position={[-5, 1, 2]} scale={[2, 6, 1]} />
        {!lite && <Lightformer form="rect" intensity={1.2} color="#eef3f0" position={[0, -5, 2]} scale={[8, 1, 1]} />}
      </Environment>
    </>
  );
}

export function useGlowTexture(): THREE.CanvasTexture {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const context = canvas.getContext('2d');
    if (context) {
      const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
      gradient.addColorStop(0, 'rgba(255,255,255,0.95)');
      gradient.addColorStop(0.28, 'rgba(255,255,255,0.42)');
      gradient.addColorStop(0.62, 'rgba(255,255,255,0.1)');
      gradient.addColorStop(1, 'rgba(255,255,255,0)');
      context.fillStyle = gradient;
      context.fillRect(0, 0, 128, 128);
    }
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    return map;
  }, []);

  useEffect(() => () => texture.dispose(), [texture]);

  return texture;
}

export function EnvGlow({
  color,
  scale = 1,
  opacity = 0.5,
  position = [0, 0, 0],
  pulse = 0.18,
  speed = 0.8,
  phase = 0,
}: {
  color: string;
  scale?: number;
  opacity?: number;
  position?: [number, number, number];
  pulse?: number;
  speed?: number;
  phase?: number;
}) {
  const texture = useGlowTexture();
  const material = useRef<THREE.SpriteMaterial>(null);
  const envRef = useEnvRef();

  useFrame(() => {
    if (!material.current) return;
    const runtime = envRef.current;
    const breathe = 1 + Math.sin(runtime.t * speed + phase) * pulse;
    material.current.opacity = opacity * runtime.intro * breathe;
  });

  return (
    <sprite position={position} scale={[scale, scale, 1]}>
      <spriteMaterial
        ref={material}
        map={texture}
        color={color}
        transparent
        opacity={0}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </sprite>
  );
}

/**
 * Controlled ambient dust — deterministic positions, additive points, capped
 * count. Gives depth without particle spam.
 */
export function EnvDust({
  color,
  count = 30,
  radius = 2.8,
  seed = 7,
  opacity = 0.36,
  size = 0.026,
  yRange = 2.8,
}: {
  color: string;
  count?: number;
  radius?: number;
  seed?: number;
  opacity?: number;
  size?: number;
  yRange?: number;
}) {
  const pointsRef = useRef<THREE.Points>(null);
  const envRef = useEnvRef();
  const positions = useMemo(() => {
    const data = new Float32Array(count * 3);
    let state = (seed * 9301 + 49297) % 233280;
    const rand = () => {
      state = (state * 9301 + 49297) % 233280;
      return state / 233280;
    };
    for (let index = 0; index < count; index += 1) {
      const angle = rand() * Math.PI * 2;
      const distance = radius * (0.25 + rand() * 0.75);
      data[index * 3] = Math.cos(angle) * distance;
      data[index * 3 + 1] = (rand() - 0.5) * yRange;
      data[index * 3 + 2] = Math.sin(angle) * distance * 0.55 - 0.4;
    }
    return data;
  }, [count, radius, seed, yRange]);

  useFrame(() => {
    const points = pointsRef.current;
    if (!points) return;
    const runtime = envRef.current;
    points.rotation.y = runtime.t * 0.018 + runtime.pointerX * 0.05;
    points.position.y = Math.sin(runtime.t * 0.12 + seed) * 0.07;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color={color}
        size={size}
        sizeAttenuation
        transparent
        opacity={opacity * 0.9}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </points>
  );
}

/** Thin glowing beam used for alignment axes and architectural hairlines. */
export function Hairline({
  length = 2,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  color,
  opacity = 0.3,
  thickness = 0.008,
}: {
  length?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  color: string;
  opacity?: number;
  thickness?: number;
}) {
  return (
    <mesh position={position} rotation={rotation}>
      <boxGeometry args={[thickness, length, thickness]} />
      <meshBasicMaterial color={color} transparent opacity={opacity} toneMapped={false} depthWrite={false} />
    </mesh>
  );
}
