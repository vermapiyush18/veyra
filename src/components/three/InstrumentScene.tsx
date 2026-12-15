'use client';

import { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';

const EMBER = '#DD7A47';
const MERCURY = '#B6BFC8';

// The scene reads scroll only to choreograph the hero; it never captures or
// reinterprets the page's scrolling. A module-level value keeps the scroll
// listener out of the render loop and off React state.
const SCENE_SCROLL = { value: 0 };

type InstrumentSceneProps = {
  active: boolean;
  onReady?: () => void;
};

function makeVGeometry(side: 'left' | 'right'): THREE.ExtrudeGeometry {
  // The two folded planes of the VEYRA monogram, copied from the 2D mark and
  // centred in three dimensions. Keeping the geometry procedural avoids an
  // asset download and lets the scene stay crisp at every viewport size.
  const points =
    side === 'left'
      ? [
          [-1.474, 2.046],
          [-0.77, 2.046],
          [-0.033, -1.386],
          [-0.033, -2.046],
        ]
      : [
          [1.474, 2.046],
          [0.77, 2.046],
          [0.033, -1.386],
          [0.033, -2.046],
        ];

  const shape = new THREE.Shape();
  shape.moveTo(points[0]![0], points[0]![1]);
  for (const point of points.slice(1)) shape.lineTo(point[0], point[1]);
  shape.closePath();

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.22,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.035,
    bevelThickness: 0.045,
    steps: 1,
  });
  geometry.translate(0, 0, -0.11);
  return geometry;
}

function makeBladeGeometry(inner: number, outer: number, span: number): THREE.ExtrudeGeometry {
  const start = -span / 2;
  const end = span / 2;
  const shape = new THREE.Shape();
  shape.moveTo(Math.cos(start) * outer, Math.sin(start) * outer);
  shape.absarc(0, 0, outer, start, end, false);
  shape.lineTo(Math.cos(end) * inner, Math.sin(end) * inner);
  shape.absarc(0, 0, inner, end, start, true);
  shape.closePath();

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.055,
    bevelEnabled: true,
    bevelSegments: 1,
    bevelSize: 0.012,
    bevelThickness: 0.012,
    curveSegments: 22,
    steps: 1,
  });
  geometry.translate(0, 0, -0.0275);
  return geometry;
}

function VMark() {
  const left = useMemo(() => makeVGeometry('left'), []);
  const right = useMemo(() => makeVGeometry('right'), []);

  useEffect(
    () => () => {
      left.dispose();
      right.dispose();
    },
    [left, right],
  );

  return (
    <group position={[0, 0.02, 0.34]}>
      <mesh geometry={left} castShadow>
        <meshPhysicalMaterial
          color="#3d4955"
          metalness={0.78}
          roughness={0.22}
          clearcoat={1}
          clearcoatRoughness={0.12}
          envMapIntensity={2.2}
        />
      </mesh>
      <mesh geometry={right} castShadow>
        <meshPhysicalMaterial
          color="#2b3640"
          metalness={0.74}
          roughness={0.27}
          clearcoat={1}
          clearcoatRoughness={0.16}
          envMapIntensity={1.9}
        />
      </mesh>
      <mesh position={[0, -1.72, 0.24]}>
        <boxGeometry args={[0.018, 0.68, 0.018]} />
        <meshBasicMaterial color={EMBER} toneMapped={false} />
      </mesh>
      <mesh position={[0, 2.16, 0]}>
        <sphereGeometry args={[0.055, 24, 24]} />
        <meshBasicMaterial color={EMBER} toneMapped={false} />
      </mesh>
    </group>
  );
}

function IrisLayer({
  count,
  inner,
  outer,
  span,
  z,
  speed,
  offset,
  scrollFactor,
  color,
}: {
  count: number;
  inner: number;
  outer: number;
  span: number;
  z: number;
  speed: number;
  offset: number;
  scrollFactor: number;
  color: string;
}) {
  const group = useRef<THREE.Group>(null);
  const geometry = useMemo(() => makeBladeGeometry(inner, outer, span), [inner, outer, span]);
  const material = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color,
        metalness: 0.9,
        roughness: 0.24,
        clearcoat: 0.8,
        clearcoatRoughness: 0.2,
        envMapIntensity: 1.7,
      }),
    [color],
  );

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useFrame((state) => {
    const elapsed = state.clock.elapsedTime;
    if (!group.current) return;
    group.current.rotation.z = elapsed * speed + SCENE_SCROLL.value * scrollFactor + offset;
    const breath = 1 + Math.sin(elapsed * 0.24 + offset * 3) * 0.012;
    group.current.scale.setScalar(breath);
  });

  return (
    <group ref={group} position={[0, 0, z]} rotation={[0.05, 0, 0]}>
      {Array.from({ length: count }, (_, index) => (
        <mesh
          key={index}
          geometry={geometry}
          material={material}
          rotation={[0, 0, (index / count) * Math.PI * 2]}
        />
      ))}
    </group>
  );
}

function SegmentedRing({
  radius,
  count,
  length,
  thickness,
  depth,
  z,
  color = '#7c8894',
  opacity = 0.5,
  offset = 0,
}: {
  radius: number;
  count: number;
  length: number;
  thickness: number;
  depth: number;
  z: number;
  color?: string;
  opacity?: number;
  offset?: number;
}) {
  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color,
        metalness: 0.94,
        roughness: 0.32,
        transparent: true,
        opacity,
      }),
    [color, opacity],
  );

  useEffect(() => () => material.dispose(), [material]);

  return (
    <group position={[0, 0, z]} rotation={[0, 0, offset]}>
      {Array.from({ length: count }, (_, index) => {
        const angle = (index / count) * Math.PI * 2;
        return (
          <mesh
            key={index}
            position={[Math.cos(angle) * radius, Math.sin(angle) * radius, 0]}
            rotation={[0, 0, angle + Math.PI / 2]}
            material={material}
          >
            <boxGeometry args={[length, thickness, depth]} />
          </mesh>
        );
      })}
    </group>
  );
}

function TickRing() {
  const positions = useMemo(() => {
    const values: number[] = [];
    for (let index = 0; index < 120; index += 1) {
      const angle = (index / 120) * Math.PI * 2;
      const long = index % 10 === 0;
      const inner = 3.54;
      const outer = long ? 3.68 : 3.61;
      values.push(
        Math.cos(angle) * inner,
        Math.sin(angle) * inner,
        0,
        Math.cos(angle) * outer,
        Math.sin(angle) * outer,
        0,
      );
    }
    return new Float32Array(values);
  }, []);

  return (
    <lineSegments>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <lineBasicMaterial color={MERCURY} transparent opacity={0.32} />
    </lineSegments>
  );
}

function ApertureRings() {
  const group = useRef<THREE.Group>(null);
  const counter = useRef<THREE.Group>(null);

  useFrame((_state, delta) => {
    if (group.current) group.current.rotation.z += delta * 0.018;
    if (counter.current) counter.current.rotation.z -= delta * 0.012;
  });

  return (
    <group rotation={[0.08, 0, -0.34]} scale={[1.18, 0.72, 1]}>
      <group ref={group}>
        <mesh>
          <torusGeometry args={[3.42, 0.012, 8, 256]} />
          <meshBasicMaterial color={MERCURY} transparent opacity={0.24} />
        </mesh>
        <mesh>
          <torusGeometry args={[2.62, 0.007, 8, 192]} />
          <meshBasicMaterial color={MERCURY} transparent opacity={0.1} />
        </mesh>
        <mesh rotation={[0, 0, -0.16]}>
          <torusGeometry args={[3.42, 0.03, 8, 128, Math.PI * 0.64]} />
          <meshBasicMaterial color={EMBER} transparent opacity={0.88} toneMapped={false} />
        </mesh>
        <mesh position={[3.42, 0, 0]}>
          <sphereGeometry args={[0.07, 24, 24]} />
          <meshBasicMaterial color={EMBER} toneMapped={false} />
        </mesh>
        <TickRing />
      </group>

      <group ref={counter}>
        <SegmentedRing radius={3.05} count={24} length={0.2} thickness={0.028} depth={0.05} z={0} opacity={0.36} />
        <SegmentedRing radius={3.27} count={16} length={0.34} thickness={0.042} depth={0.07} z={-0.06} opacity={0.48} />
      </group>
    </group>
  );
}

function Gantry() {
  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#303a43',
        metalness: 0.82,
        roughness: 0.38,
      }),
    [],
  );

  useEffect(() => () => material.dispose(), [material]);

  const bars: Array<{ position: [number, number, number]; size: [number, number, number]; rotation?: [number, number, number] }> = [
    { position: [-2.82, 0, 0], size: [0.035, 5.15, 0.035] },
    { position: [2.82, 0, 0], size: [0.035, 5.15, 0.035] },
    { position: [0, 2.57, 0], size: [5.67, 0.035, 0.035] },
    { position: [0, -2.57, 0], size: [5.67, 0.035, 0.035] },
    { position: [-2.36, 2.1, 0], size: [1.05, 0.022, 0.022], rotation: [0, 0, -0.66] },
    { position: [2.36, 2.1, 0], size: [1.05, 0.022, 0.022], rotation: [0, 0, 0.66] },
    { position: [-2.36, -2.1, 0], size: [1.05, 0.022, 0.022], rotation: [0, 0, 0.66] },
    { position: [2.36, -2.1, 0], size: [1.05, 0.022, 0.022], rotation: [0, 0, -0.66] },
    { position: [-2.82, 1.2, 0], size: [0.3, 0.018, 0.018] },
    { position: [2.82, 1.2, 0], size: [0.3, 0.018, 0.018] },
    { position: [-2.82, -1.2, 0], size: [0.3, 0.018, 0.018] },
    { position: [2.82, -1.2, 0], size: [0.3, 0.018, 0.018] },
  ];

  return (
    <group position={[0, 0, -1.55]}>
      {bars.map((bar, index) => (
        <mesh
          key={index}
          position={bar.position}
          rotation={bar.rotation ?? [0, 0, 0]}
          material={material}
        >
          <boxGeometry args={bar.size} />
        </mesh>
      ))}
      {[
        [-2.82, 2.57],
        [2.82, 2.57],
        [-2.82, -2.57],
        [2.82, -2.57],
      ].map(([x, y]) => (
        <mesh key={`${x}-${y}`} position={[x!, y!, 0]} material={material}>
          <sphereGeometry args={[0.065, 16, 16]} />
        </mesh>
      ))}
      <mesh position={[2.82, 2.57, 0.03]}>
        <sphereGeometry args={[0.026, 12, 12]} />
        <meshBasicMaterial color={EMBER} toneMapped={false} />
      </mesh>
    </group>
  );
}

function Orbit() {
  const group = useRef<THREE.Group>(null);

  useFrame((_state, delta) => {
    if (group.current) group.current.rotation.z += delta * 0.008;
  });

  return (
    <group ref={group} position={[0, 0, -0.78]} rotation={[1.02, -0.24, 0.36]}>
      <mesh>
        <torusGeometry args={[3.98, 0.008, 6, 220]} />
        <meshBasicMaterial color={MERCURY} transparent opacity={0.13} />
      </mesh>
      <mesh rotation={[0, 0, -0.4]}>
        <torusGeometry args={[3.98, 0.016, 6, 96, Math.PI * 0.16]} />
        <meshBasicMaterial color={EMBER} transparent opacity={0.55} toneMapped={false} />
      </mesh>
      <mesh position={[3.98, 0, 0]}>
        <sphereGeometry args={[0.04, 16, 16]} />
        <meshBasicMaterial color={EMBER} toneMapped={false} />
      </mesh>
    </group>
  );
}

function Core() {
  return (
    <group position={[0, 0, -0.62]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[2.55, 2.55, 0.12, 96]} />
        <meshPhysicalMaterial
          color="#070a0d"
          metalness={0.72}
          roughness={0.24}
          clearcoat={1}
          clearcoatRoughness={0.16}
          envMapIntensity={1.2}
        />
      </mesh>
      <mesh position={[0, 0, 0.07]}>
        <circleGeometry args={[1.46, 96]} />
        <meshPhysicalMaterial
          color="#080b0e"
          metalness={0.5}
          roughness={0.1}
          clearcoat={1}
          transmission={0.18}
          thickness={0.5}
          transparent
          opacity={0.94}
        />
      </mesh>
      <mesh position={[0, 0, 0.075]}>
        <ringGeometry args={[1.46, 1.49, 96]} />
        <meshBasicMaterial color={MERCURY} transparent opacity={0.32} />
      </mesh>
      <mesh position={[0, 0, 0.08]}>
        <ringGeometry args={[1.16, 1.17, 96]} />
        <meshBasicMaterial color={EMBER} transparent opacity={0.18} />
      </mesh>
      <mesh position={[0, 0, 0.072]}>
        <ringGeometry args={[1.9, 1.925, 96]} />
        <meshBasicMaterial color={MERCURY} transparent opacity={0.12} />
      </mesh>
      <mesh>
        <torusGeometry args={[2.56, 0.026, 8, 128]} />
        <meshPhysicalMaterial
          color="#69747f"
          metalness={0.95}
          roughness={0.28}
          clearcoat={1}
          envMapIntensity={1.6}
        />
      </mesh>
      {Array.from({ length: 16 }, (_, index) => {
        const angle = (index / 16) * Math.PI * 2;
        return (
          <mesh
            key={index}
            position={[Math.cos(angle) * 2.34, Math.sin(angle) * 2.34, 0.1]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <cylinderGeometry args={[0.018, 0.018, 0.03, 8]} />
            <meshStandardMaterial color="#7f8b96" metalness={0.9} roughness={0.3} />
          </mesh>
        );
      })}
    </group>
  );
}

function Glow() {
  const texture = useMemo(() => {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const context = canvas.getContext('2d');
    if (!context) return null;
    const gradient = context.createRadialGradient(128, 128, 0, 128, 128, 128);
    gradient.addColorStop(0, 'rgba(221, 122, 71, 0.5)');
    gradient.addColorStop(0.32, 'rgba(221, 122, 71, 0.16)');
    gradient.addColorStop(0.7, 'rgba(221, 122, 71, 0.04)');
    gradient.addColorStop(1, 'rgba(221, 122, 71, 0)');
    context.fillStyle = gradient;
    context.fillRect(0, 0, 256, 256);
    const result = new THREE.CanvasTexture(canvas);
    result.colorSpace = THREE.SRGBColorSpace;
    return result;
  }, []);

  useEffect(() => () => texture?.dispose(), [texture]);

  if (!texture) return null;

  return (
    <mesh position={[0, 0, -1.05]} scale={[7.4, 7.4, 1]}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial
        map={texture}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        opacity={0.62}
      />
    </mesh>
  );
}

function Rig() {
  const group = useRef<THREE.Group>(null);

  useEffect(() => {
    const onScroll = () => {
      const viewport = Math.max(window.innerHeight, 1);
      SCENE_SCROLL.value = THREE.MathUtils.clamp(window.scrollY / viewport, 0, 1.4);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useFrame((state, delta) => {
    const elapsed = state.clock.elapsedTime;
    const progress = SCENE_SCROLL.value;

    if (group.current) {
      group.current.rotation.y = THREE.MathUtils.damp(
        group.current.rotation.y,
        Math.sin(elapsed * 0.07) * 0.12 + progress * 0.42,
        2.2,
        delta,
      );
      group.current.rotation.x = THREE.MathUtils.damp(
        group.current.rotation.x,
        -0.055 + Math.sin(elapsed * 0.1) * 0.018 + progress * 0.05,
        2.2,
        delta,
      );
      group.current.position.y = Math.sin(elapsed * 0.15) * 0.07 + progress * 0.16;
    }

    state.camera.position.x = THREE.MathUtils.damp(
      state.camera.position.x,
      Math.sin(elapsed * 0.05) * 0.05,
      1.8,
      delta,
    );
    state.camera.position.y = THREE.MathUtils.damp(
      state.camera.position.y,
      0.16 + progress * 0.2,
      2,
      delta,
    );
    state.camera.position.z = THREE.MathUtils.damp(state.camera.position.z, 9.15 - progress * 0.9, 2, delta);
    state.camera.lookAt(0, 0, 0);
  });

  return (
    <group ref={group} scale={0.93}>
      <Glow />
      <Gantry />
      <Orbit />
      <Core />
      <IrisLayer
        count={12}
        inner={1.52}
        outer={2.42}
        span={(Math.PI * 2 * 0.76) / 12}
        z={-0.32}
        speed={0.026}
        offset={0.1}
        scrollFactor={0.3}
        color="#222c35"
      />
      <IrisLayer
        count={10}
        inner={1.62}
        outer={2.28}
        span={(Math.PI * 2 * 0.82) / 10}
        z={-0.14}
        speed={-0.018}
        offset={0.5}
        scrollFactor={-0.22}
        color="#2b3641"
      />
      <ApertureRings />
      <VMark />
    </group>
  );
}

function ReadySignal({ onReady }: { onReady?: () => void }) {
  const frames = useRef(0);
  const fired = useRef(false);

  useFrame(() => {
    if (fired.current) return;
    frames.current += 1;
    if (frames.current >= 2) {
      fired.current = true;
      onReady?.();
    }
  });

  return null;
}

function SceneContents() {
  return (
    <>
      <ambientLight intensity={0.3} />
      <directionalLight position={[4, 6, 5]} intensity={3.2} color="#e8f1f8" />
      <directionalLight position={[-5, 2, -2]} intensity={2.1} color="#7f9bb4" />
      <pointLight position={[0, 2.4, 5]} intensity={8} distance={12} color="#ffffff" />
      <pointLight position={[4.5, 1, 3]} intensity={17} distance={9} color={EMBER} />
      <pointLight position={[-4, -1.5, 2]} intensity={9} distance={8} color="#8ca7bd" />
      <pointLight position={[0, 0, -2]} intensity={8} distance={7} color={EMBER} />
      <spotLight
        position={[0, 5.2, 3.6]}
        angle={0.62}
        penumbra={1}
        intensity={22}
        distance={16}
        color="#dfe9f2"
      />
      <Rig />
      <Environment resolution={192}>
        <Lightformer form="rect" intensity={4.2} color="#ffffff" position={[0, 5, 4]} scale={[10, 3, 1]} />
        <Lightformer form="rect" intensity={2.4} color="#8fb4cf" position={[-6, 0, 2]} scale={[3, 8, 1]} />
        <Lightformer form="rect" intensity={3} color={EMBER} position={[6, -1, 1]} scale={[2, 6, 1]} />
        <Lightformer form="rect" intensity={1.5} color="#e8edf2" position={[0, -5, 2]} scale={[8, 1, 1]} />
      </Environment>
    </>
  );
}

export default function InstrumentScene({ active, onReady }: InstrumentSceneProps) {
  return (
    <Canvas
      className="!absolute inset-0"
      dpr={[1, 1.5]}
      frameloop={active ? 'always' : 'never'}
      camera={{ position: [0, 0.16, 9.15], fov: 32 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      style={{ pointerEvents: 'none' }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        gl.toneMappingExposure = 1.12;
      }}
    >
      <Suspense fallback={null}>
        <SceneContents />
        <ReadySignal onReady={onReady} />
      </Suspense>
    </Canvas>
  );
}
