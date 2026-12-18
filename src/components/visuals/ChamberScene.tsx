'use client';

import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float, MeshDistortMaterial } from '@react-three/drei';
import * as THREE from 'three';

type ShapeKind = 'diamond' | 'knot' | 'icosa' | 'octa' | 'ring' | 'shard' | 'orb';

export type ChamberSceneProps = {
  variant?: 'hero' | 'panel' | 'compact';
  shapes?: ShapeKind[];
  className?: string;
};

const EMERALD = '#20b89a';
const ICE = '#82ddf0';
const CHAMPAGNE = '#d6c6a3';
const BONE = '#f1ece2';

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const q = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(q.matches);
    sync();
    q.addEventListener('change', sync);
    return () => q.removeEventListener('change', sync);
  }, []);
  return reduced;
}

function Diamond({ position, scale = 1, color = EMERALD, speed = 1 }: { position: [number, number, number]; scale?: number; color?: string; speed?: number }) {
  const ref = useRef<THREE.Mesh>(null);
  const geom = useMemo(() => {
    // diamond/octahedron-inspired gem (open3dmodel geometric/diamond shape)
    const g = new THREE.OctahedronGeometry(1, 0);
    g.scale(0.85, 1.25, 0.85);
    return g;
  }, []);
  useFrame((state) => {
    const m = ref.current;
    if (!m) return;
    const t = state.clock.elapsedTime * speed;
    m.rotation.y = t * 0.28;
    m.rotation.x = Math.sin(t * 0.35) * 0.18;
    m.position.y = position[1] + Math.sin(t * 0.7) * 0.12;
  });
  return (
    <mesh ref={ref} geometry={geom} position={position} scale={scale}>
      <meshPhysicalMaterial
        color={color}
        metalness={0.18}
        roughness={0.08}
        transmission={0.72}
        thickness={1.2}
        ior={1.7}
        clearcoat={1}
        clearcoatRoughness={0.12}
        envMapIntensity={1.8}
        transparent
        opacity={0.92}
      />
    </mesh>
  );
}

function WireKnot({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    const m = ref.current;
    if (!m) return;
    const t = state.clock.elapsedTime;
    m.rotation.x = t * 0.16;
    m.rotation.y = t * 0.22;
  });
  return (
    <mesh ref={ref} position={position} scale={scale}>
      <torusKnotGeometry args={[0.72, 0.2, 180, 24, 2, 3]} />
      <meshPhysicalMaterial color={CHAMPAGNE} metalness={0.92} roughness={0.18} envMapIntensity={2.2} clearcoat={0.8} />
    </mesh>
  );
}

function GlassOrb({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <Float speed={1.4} rotationIntensity={0.25} floatIntensity={0.6}>
      <mesh position={position} scale={scale}>
        <sphereGeometry args={[1, 64, 64]} />
        <MeshDistortMaterial color={ICE} metalness={0.05} roughness={0.05} transmission={0.85} thickness={1.4} ior={1.45} distort={0.18} speed={1.6} transparent opacity={0.55} />
      </mesh>
    </Float>
  );
}

function Icosa({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    const m = ref.current;
    if (!m) return;
    const t = state.clock.elapsedTime;
    m.rotation.y = t * 0.2;
    m.rotation.z = t * 0.12;
    m.position.y = position[1] + Math.sin(t * 0.55 + position[0]) * 0.1;
  });
  return (
    <mesh ref={ref} position={position} scale={scale}>
      <icosahedronGeometry args={[1, 0]} />
      <meshPhysicalMaterial color="#3d8f86" metalness={0.45} roughness={0.16} envMapIntensity={1.8} clearcoat={0.9} transparent opacity={0.9} />
    </mesh>
  );
}

function OctaFrame({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    const m = ref.current;
    if (!m) return;
    const t = state.clock.elapsedTime;
    m.rotation.x = t * 0.18;
    m.rotation.y = t * 0.26;
  });
  return (
    <mesh ref={ref} position={position} scale={scale}>
      <octahedronGeometry args={[1, 0]} />
      <meshStandardMaterial color={BONE} metalness={0.8} roughness={0.25} wireframe transparent opacity={0.55} />
    </mesh>
  );
}

function Ring({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    const m = ref.current;
    if (!m) return;
    const t = state.clock.elapsedTime;
    m.rotation.x = Math.PI / 2.4 + Math.sin(t * 0.3) * 0.15;
    m.rotation.z = t * 0.12;
  });
  return (
    <mesh ref={ref} position={position} scale={scale}>
      <torusGeometry args={[1, 0.035, 16, 120]} />
      <meshStandardMaterial color={CHAMPAGNE} metalness={0.95} roughness={0.2} emissive={CHAMPAGNE} emissiveIntensity={0.12} />
    </mesh>
  );
}

function Shard({ position, scale = 1, rot = 0 }: { position: [number, number, number]; scale?: number; rot?: number }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    const m = ref.current;
    if (!m) return;
    const t = state.clock.elapsedTime;
    m.rotation.y = rot + t * 0.14;
    m.rotation.z = Math.sin(t * 0.4 + rot) * 0.12;
    m.position.y = position[1] + Math.sin(t * 0.8 + rot) * 0.08;
  });
  return (
    <mesh ref={ref} position={position} scale={scale}>
      <coneGeometry args={[0.45, 1.6, 4, 1]} />
      <meshPhysicalMaterial color={EMERALD} metalness={0.25} roughness={0.12} transmission={0.25} thickness={0.8} clearcoat={1} envMapIntensity={1.6} transparent opacity={0.82} />
    </mesh>
  );
}

function SceneContents({ shapes, reduced }: { shapes: ShapeKind[]; reduced: boolean }) {
  const group = useRef<THREE.Group>(null);
  useFrame((state) => {
    const g = group.current;
    if (!g || reduced) return;
    // gentle cursor parallax
    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, state.pointer.x * 0.18, 0.03);
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, -state.pointer.y * 0.1, 0.03);
  });

  const items = shapes.map((kind, i) => {
    const x = (i - (shapes.length - 1) / 2) * 1.35;
    const y = [0.2, -0.15, 0.35, -0.25, 0.1, -0.1, 0][i % 7];
    const z = [-0.2, 0.3, -0.6, 0.1, -0.4, 0.2, 0][i % 7];
    const pos: [number, number, number] = [x, y, z];
    const s = 0.72 + (i % 3) * 0.12;
    if (kind === 'diamond') return <Diamond key={i} position={pos} scale={s} speed={0.9 + i * 0.05} />;
    if (kind === 'knot') return <WireKnot key={i} position={pos} scale={s * 0.72} />;
    if (kind === 'orb') return <GlassOrb key={i} position={pos} scale={s * 0.75} />;
    if (kind === 'icosa') return <Icosa key={i} position={pos} scale={s * 0.7} />;
    if (kind === 'octa') return <OctaFrame key={i} position={pos} scale={s * 0.9} />;
    if (kind === 'ring') return <Ring key={i} position={[pos[0], pos[1], pos[2]]} scale={s * 1.1} />;
    return <Shard key={i} position={pos} scale={s * 0.7} rot={i * 0.8} />;
  });

  return (
    <group ref={group}>
      <ambientLight intensity={0.45} />
      <pointLight position={[4, 4, 5]} intensity={18} color={BONE} />
      <pointLight position={[-5, 2, 3]} intensity={12} color={ICE} />
      <pointLight position={[0, -3, 4]} intensity={10} color={EMERALD} />
      <spotLight position={[3, 6, 4]} angle={0.4} penumbra={1} intensity={14} color={CHAMPAGNE} />
      {!reduced ? items : items.slice(0, Math.max(2, Math.ceil(items.length / 2)))}
      <Environment preset="city" environmentIntensity={0.55} />
    </group>
  );
}

export function ChamberScene({ variant = 'panel', shapes, className = '' }: ChamberSceneProps) {
  const reduced = usePrefersReducedMotion();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const chosen = shapes ?? (variant === 'hero'
    ? ['diamond', 'knot', 'orb', 'ring', 'icosa']
    : variant === 'compact'
      ? ['diamond', 'octa', 'ring']
      : ['diamond', 'icosa', 'ring', 'orb']);

  const height = variant === 'hero' ? 520 : variant === 'compact' ? 260 : 360;

  return (
    <div
      className={`relative w-full overflow-hidden ${className}`}
      style={{ height, minHeight: height }}
      aria-hidden="true"
      role="presentation"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_50%_45%,rgba(32,184,154,0.14),transparent_62%),radial-gradient(ellipse_40%_40%_at_75%_30%,rgba(130,221,240,0.1),transparent_60%)]" />
      {mounted && !reduced ? (
        <Canvas
          dpr={[1, 1.75]}
          camera={{ position: [0, 0, variant === 'hero' ? 6.2 : 5.4], fov: 42 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          style={{ position: 'absolute', inset: 0 }}
        >
          <Suspense fallback={null}>
            <SceneContents shapes={chosen} reduced={false} />
          </Suspense>
        </Canvas>
      ) : mounted ? (
        <Canvas
          dpr={[1, 1.2]}
          camera={{ position: [0, 0, variant === 'hero' ? 6.2 : 5.4], fov: 42 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
          frameloop="demand"
          style={{ position: 'absolute', inset: 0 }}
        >
          <Suspense fallback={null}>
            <SceneContents shapes={chosen.slice(0, 3)} reduced={true} />
          </Suspense>
        </Canvas>
      ) : (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="h-40 w-40 rounded-full border border-[rgba(214,198,163,0.16)] bg-[radial-gradient(circle_at_40%_35%,rgba(32,184,154,0.22),transparent_62%)]" />
        </div>
      )}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#050607] to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#050607]/50 to-transparent" />
    </div>
  );
}

export default ChamberScene;
