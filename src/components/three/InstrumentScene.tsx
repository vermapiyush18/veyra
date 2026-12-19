'use client';

import { Suspense, useEffect, useMemo, useRef, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { INSTRUMENT_STATE } from './instrument-state';

const EMBER = '#2BB79E';
const MERCURY = '#B6BFC8';

// Scene-wide choreography lives outside React state: scroll and the one-time
// intro never trigger a component re-render. The instrument moves autonomously.

type Vec3 = [number, number, number];

type InstrumentSceneProps = {
  active: boolean;
  onReady?: () => void;
};

function ease(t: number) {
  return 1 - Math.pow(1 - THREE.MathUtils.clamp(t, 0, 1), 3);
}

function makeVGeometry(side: 'left' | 'right'): THREE.ExtrudeGeometry {
  // The new VEYRA Aperture mark, mapped from its 64-unit SVG construction into
  // the three-dimensional instrument. Sharp convergence, asymmetric tops.
  const points =
    side === 'left'
      ? [
          [-1.995, 1.805],
          [-0.808, 1.805],
          [-0.048, -1.52],
          [0, -2.185],
          [-0.285, -2.185],
        ]
      : [
          [1.995, 2.09],
          [0.808, 2.09],
          [0.048, -1.52],
          [0, -2.185],
          [0.285, -2.185],
        ];

  const shape = new THREE.Shape();
  shape.moveTo(points[0]![0], points[0]![1]);
  for (const point of points.slice(1)) shape.lineTo(point[0], point[1]);
  shape.closePath();

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.24,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.03,
    bevelThickness: 0.04,
    steps: 1,
  });
  geometry.translate(0, 0, -0.12);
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
    depth: 0.05,
    bevelEnabled: true,
    bevelSegments: 1,
    bevelSize: 0.011,
    bevelThickness: 0.011,
    curveSegments: 22,
    steps: 1,
  });
  geometry.translate(0, 0, -0.025);
  return geometry;
}

/**
 * THE MERIDIAN ENGINE — independent offset plates that give the aperture a
 * layered, physical depth. The plates are procedural so they stay crisp at any
 * resolution and add no download weight.
 */
function MeridianPlates() {
  const group = useRef<THREE.Group>(null);
  const material = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#3a4249',
        metalness: 0.74,
        roughness: 0.32,
        clearcoat: 0.6,
        clearcoatRoughness: 0.24,
        envMapIntensity: 1.7,
      }),
    [],
  );

  useEffect(() => () => material.dispose(), [material]);

  useFrame((state) => {
    if (group.current) {
      group.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.09) * 0.025 + INSTRUMENT_STATE.scroll * 0.09;
    }
  });

  return (
    <group ref={group}>
      {Array.from({ length: 8 }, (_, index) => {
        const angle = (index / 8) * Math.PI * 2 + 0.22;
        const front = index % 2 === 0;
        return (
          <group
            key={index}
            position={[Math.cos(angle) * 2.12, Math.sin(angle) * 2.12, front ? 0.4 : -0.46]}
            rotation={[front ? -0.14 : 0.16, front ? 0.2 : -0.2, angle + Math.PI / 2]}
          >
            <mesh material={material}>
              <boxGeometry args={[front ? 1.16 : 0.94, 0.2, 0.13]} />
            </mesh>
            <mesh position={[0, front ? 0.11 : -0.11, 0.01]}>
              <boxGeometry args={[0.52, 0.012, 0.012]} />
              <meshBasicMaterial
                color={index === 1 || index === 5 ? EMBER : MERCURY}
                transparent
                opacity={index === 1 || index === 5 ? 0.8 : 0.3}
                toneMapped={false}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

function IntroClock() {
  useEffect(() => {
    INSTRUMENT_STATE.intro = 0;
  }, []);

  useFrame((_state, delta) => {
    INSTRUMENT_STATE.intro = Math.min(1, INSTRUMENT_STATE.intro + delta / 1.7);
  });
  return null;
}

function IntroGroup({
  children,
  from = [0, 0, -1.2],
  rotationFrom = [0, 0, 0],
  delay = 0,
  scrollShift = [0, 0, 0],
}: {
  children: ReactNode;
  from?: Vec3;
  rotationFrom?: Vec3;
  delay?: number;
  scrollShift?: Vec3;
}) {
  const group = useRef<THREE.Group>(null);

  useFrame(() => {
    if (!group.current) return;
    const progress = ease((INSTRUMENT_STATE.intro - delay) / (1 - delay));
    const scroll = INSTRUMENT_STATE.scroll;
    group.current.position.set(
      THREE.MathUtils.lerp(from[0], 0, progress) + scrollShift[0] * scroll,
      THREE.MathUtils.lerp(from[1], 0, progress) + scrollShift[1] * scroll,
      THREE.MathUtils.lerp(from[2], 0, progress) + scrollShift[2] * scroll,
    );
    group.current.rotation.set(
      THREE.MathUtils.lerp(rotationFrom[0], 0, progress),
      THREE.MathUtils.lerp(rotationFrom[1], 0, progress),
      THREE.MathUtils.lerp(rotationFrom[2], 0, progress),
    );
    group.current.scale.setScalar(0.9 + progress * 0.1);
  });

  return <group ref={group}>{children}</group>;
}

function StructuralFrame({
  width,
  height,
  z,
  rotation,
  color,
  opacity = 1,
  openRight = false,
}: {
  width: number;
  height: number;
  z: number;
  rotation: Vec3;
  color: string;
  opacity?: number;
  openRight?: boolean;
}) {
  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color,
        metalness: 0.78,
        roughness: 0.38,
        transparent: opacity < 1,
        opacity,
      }),
    [color, opacity],
  );

  useEffect(() => () => material.dispose(), [material]);

  const topWidth = openRight ? width * 0.7 : width;
  const bottomWidth = openRight ? width * 0.82 : width;

  return (
    <group position={[0, 0, z]} rotation={rotation}>
      <mesh position={[-width / 2, 0, 0]} material={material}>
        <boxGeometry args={[0.04, height, 0.05]} />
      </mesh>
      {!openRight && (
        <mesh position={[width / 2, 0, 0]} material={material}>
          <boxGeometry args={[0.04, height, 0.05]} />
        </mesh>
      )}
      <mesh position={[-width / 2 + topWidth / 2, height / 2, 0]} material={material}>
        <boxGeometry args={[topWidth, 0.04, 0.05]} />
      </mesh>
      <mesh position={[-width / 2 + bottomWidth / 2, -height / 2, 0]} material={material}>
        <boxGeometry args={[bottomWidth, 0.04, 0.05]} />
      </mesh>
      <mesh position={[-width / 2, height / 2, 0]} material={material}>
        <sphereGeometry args={[0.055, 12, 12]} />
      </mesh>
      <mesh position={[-width / 2, -height / 2, 0]} material={material}>
        <sphereGeometry args={[0.055, 12, 12]} />
      </mesh>
      {!openRight && (
        <mesh position={[width / 2, height / 2, 0.02]}>
          <sphereGeometry args={[0.028, 12, 12]} />
          <meshBasicMaterial color={EMBER} toneMapped={false} />
        </mesh>
      )}
      <mesh position={[-width / 4, 0, 0]} material={material}>
        <boxGeometry args={[0.018, height * 0.55, 0.018]} />
      </mesh>
    </group>
  );
}

function RearStructure() {
  return (
    <>
      <StructuralFrame width={6.1} height={5.3} z={-2.15} rotation={[0.05, 0.12, 0.1]} color="#2a3137" />
      <StructuralFrame width={5.3} height={4.5} z={-1.65} rotation={[-0.04, -0.16, -0.15]} color="#353d44" openRight />
      <StructuralFrame width={4.7} height={4.9} z={-1.15} rotation={[0.02, 0.08, 0.04]} color="#454d54" opacity={0.86} />
    </>
  );
}

function RailAssembly() {
  const material = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#4a525a', metalness: 0.86, roughness: 0.3 }),
    [],
  );

  useEffect(() => () => material.dispose(), [material]);

  return (
    <group position={[0, 0, 0.62]} rotation={[0.02, 0.22, -0.06]}>
      <mesh position={[2.38, 0, 0]} material={material}>
        <boxGeometry args={[0.05, 3.9, 0.05]} />
      </mesh>
      <mesh position={[1.7, 1.95, 0]} material={material}>
        <boxGeometry args={[1.4, 0.045, 0.05]} />
      </mesh>
      <mesh position={[1.7, -1.95, 0]} material={material}>
        <boxGeometry args={[1.4, 0.045, 0.05]} />
      </mesh>
      <mesh position={[2.38, 1.4, 0.03]} rotation={[0, 0, Math.PI / 2]}>
        <boxGeometry args={[0.36, 0.012, 0.012]} />
        <meshBasicMaterial color={EMBER} toneMapped={false} />
      </mesh>
      {[1.4, 0, -1.4].map((y) => (
        <mesh key={y} position={[2.38, y, 0.03]} material={material}>
          <sphereGeometry args={[0.035, 12, 12]} />
        </mesh>
      ))}
    </group>
  );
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
    <group position={[0, 0.02, 0.12]} scale={0.7}>
      <mesh geometry={left}>
        <meshPhysicalMaterial
          color="#525b63"
          metalness={0.62}
          roughness={0.3}
          clearcoat={0.6}
          clearcoatRoughness={0.22}
          envMapIntensity={2}
        />
      </mesh>
      <mesh geometry={right}>
        <meshPhysicalMaterial
          color="#424a51"
          metalness={0.62}
          roughness={0.32}
          clearcoat={0.55}
          clearcoatRoughness={0.24}
          envMapIntensity={1.8}
        />
      </mesh>
      <mesh position={[0.72, 1.62, 0.2]} rotation={[0, 0, 1.16]}>
        <boxGeometry args={[0.32, 0.014, 0.014]} />
        <meshBasicMaterial color={EMBER} toneMapped={false} />
      </mesh>
      <mesh position={[0, -2.06, 0.18]}>
        <sphereGeometry args={[0.04, 16, 16]} />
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
        metalness: 0.8,
        roughness: 0.36,
        clearcoat: 0.5,
        clearcoatRoughness: 0.3,
        envMapIntensity: 1.3,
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
    const intro = ease(INSTRUMENT_STATE.intro);
    group.current.rotation.z =
      elapsed * speed + INSTRUMENT_STATE.scroll * scrollFactor + offset + (1 - intro) * 0.55;
    const breath = 1 + Math.sin(elapsed * 0.22 + offset * 3) * 0.01 + INSTRUMENT_STATE.scroll * 0.02;
    group.current.scale.setScalar((0.92 + intro * 0.08) * breath);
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
        metalness: 0.88,
        roughness: 0.36,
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
        <mesh rotation={[0, 0, -0.16]}>
          <torusGeometry args={[3.42, 0.028, 8, 128, Math.PI * 0.64]} />
          <meshBasicMaterial color={EMBER} transparent opacity={0.86} toneMapped={false} />
        </mesh>
        <mesh position={[3.42, 0, 0]}>
          <sphereGeometry args={[0.065, 20, 20]} />
          <meshBasicMaterial color={EMBER} toneMapped={false} />
        </mesh>
        <TickRing />
      </group>
      <group ref={counter}>
        <SegmentedRing radius={3.05} count={24} length={0.2} thickness={0.028} depth={0.05} z={0} opacity={0.34} />
        <SegmentedRing radius={3.27} count={16} length={0.34} thickness={0.042} depth={0.07} z={-0.06} opacity={0.46} />
      </group>
    </group>
  );
}

function Orbit() {
  const group = useRef<THREE.Group>(null);

  useFrame((_state, delta) => {
    if (group.current) group.current.rotation.z += delta * 0.008;
  });

  return (
    <group ref={group} position={[0, 0, -0.85]} rotation={[1.02, -0.24, 0.36]}>
      <mesh>
        <torusGeometry args={[3.98, 0.008, 6, 220]} />
        <meshBasicMaterial color={MERCURY} transparent opacity={0.12} />
      </mesh>
      <mesh rotation={[0, 0, -0.4]}>
        <torusGeometry args={[3.98, 0.016, 6, 96, Math.PI * 0.16]} />
        <meshBasicMaterial color={EMBER} transparent opacity={0.52} toneMapped={false} />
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
          color="#080b0d"
          metalness={0.7}
          roughness={0.32}
          clearcoat={0.7}
          clearcoatRoughness={0.25}
          envMapIntensity={1}
        />
      </mesh>
      <mesh position={[0, 0, 0.07]}>
        <circleGeometry args={[1.46, 96]} />
        <meshPhysicalMaterial
          color="#070a0c"
          metalness={0.45}
          roughness={0.12}
          clearcoat={1}
          transmission={0.16}
          thickness={0.5}
          transparent
          opacity={0.94}
        />
      </mesh>
      <mesh position={[0, 0, 0.075]}>
        <ringGeometry args={[1.46, 1.49, 96]} />
        <meshBasicMaterial color={MERCURY} transparent opacity={0.3} />
      </mesh>
      <mesh position={[0, 0, 0.08]}>
        <ringGeometry args={[1.16, 1.17, 96]} />
        <meshBasicMaterial color={EMBER} transparent opacity={0.17} />
      </mesh>
      <mesh position={[0, 0, 0.072]}>
        <ringGeometry args={[1.9, 1.925, 96]} />
        <meshBasicMaterial color={MERCURY} transparent opacity={0.11} />
      </mesh>
      {Array.from({ length: 8 }, (_, index) => {
        const angle = (index / 8) * Math.PI * 2;
        return (
          <mesh
            key={`panel-${index}`}
            position={[Math.cos(angle) * 2.06, Math.sin(angle) * 2.06, 0.06]}
            rotation={[0, 0, angle + Math.PI / 2]}
          >
            <boxGeometry args={[0.26, 0.075, 0.02]} />
            <meshStandardMaterial color="#171c20" metalness={0.5} roughness={0.52} />
          </mesh>
        );
      })}
      <mesh>
        <torusGeometry args={[2.56, 0.024, 8, 128]} />
        <meshStandardMaterial color="#5f676f" metalness={0.88} roughness={0.34} />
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
            <meshStandardMaterial color="#6d757d" metalness={0.88} roughness={0.34} />
          </mesh>
        );
      })}
    </group>
  );
}

function Glow() {
  const material = useRef<THREE.MeshBasicMaterial>(null);
  const texture = useMemo(() => {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const context = canvas.getContext('2d');
    if (!context) return null;
    const gradient = context.createRadialGradient(128, 128, 0, 128, 128, 128);
    gradient.addColorStop(0, 'rgba(43, 183, 158, 0.48)');
    gradient.addColorStop(0.32, 'rgba(43, 183, 158, 0.14)');
    gradient.addColorStop(0.7, 'rgba(43, 183, 158, 0.03)');
    gradient.addColorStop(1, 'rgba(43, 183, 158, 0)');
    context.fillStyle = gradient;
    context.fillRect(0, 0, 256, 256);
    const result = new THREE.CanvasTexture(canvas);
    result.colorSpace = THREE.SRGBColorSpace;
    return result;
  }, []);

  useEffect(() => () => texture?.dispose(), [texture]);

  useFrame(() => {
    if (material.current) {
      material.current.opacity = 0.1 + ease(INSTRUMENT_STATE.intro) * 0.5;
    }
  });

  if (!texture) return null;

  return (
    <mesh position={[0, 0, -1.1]} scale={[7.4, 7.4, 1]}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial
        ref={material}
        map={texture}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        opacity={0.1}
      />
    </mesh>
  );
}

function Rig() {
  const group = useRef<THREE.Group>(null);

  useEffect(() => {
    // Map scroll to the stage's own journey instead of raw page scroll. On
    // desktop the stage is sticky inside its runway; on stacked layouts it
    // travels through the viewport. Both map cleanly onto the approved 0–1.4
    // range so every existing transform and camera formula stays untouched.
    const stage = document.querySelector<HTMLElement>('[class*="stageAspect"]');
    const sticky = stage?.closest<HTMLElement>('[class*="stickyStage"]') ?? null;
    const cell = sticky?.closest<HTMLElement>('[class*="stageCell"]') ?? null;
    let frame = 0;

    const update = () => {
      frame = 0;
      const viewport = Math.max(window.innerHeight, 1);
      let progress = 0;

      if (stage && sticky && cell && window.getComputedStyle(sticky).position === 'sticky') {
        const cellRect = cell.getBoundingClientRect();
        const stickyRect = sticky.getBoundingClientRect();
        const travel = Math.max(0, cell.offsetHeight - sticky.offsetHeight);
        if (travel > 4) {
          const travelled = THREE.MathUtils.clamp(stickyRect.top - cellRect.top, 0, travel);
          progress = (travelled / travel) * 1.4;
        }
      }

      if (!stage || progress === 0) {
        const target = stage ?? sticky;
        if (target) {
          const rect = target.getBoundingClientRect();
          const span = viewport + Math.max(1, rect.height);
          const stacked = THREE.MathUtils.clamp((viewport - rect.top) / span, 0, 1);
          // Only use the stacked journey when the stage is not actively
          // pinned; desktop keeps 0 while parked before its runway begins.
          const pinned = sticky !== null && window.getComputedStyle(sticky).position === 'sticky';
          if (!pinned) progress = stacked * 1.4;
        }
      }

      INSTRUMENT_STATE.scroll = THREE.MathUtils.clamp(progress, 0, 1.4);
    };

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('load', schedule);
    const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(schedule) : null;
    if (cell) resizeObserver?.observe(cell);
    if (sticky) resizeObserver?.observe(sticky);
    if (stage) resizeObserver?.observe(stage);
    document.fonts?.ready.then(schedule).catch(() => undefined);

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('load', schedule);
      resizeObserver?.disconnect();
    };
  }, []);

  useFrame((state, delta) => {
    const elapsed = state.clock.elapsedTime;
    const progress = INSTRUMENT_STATE.scroll;
    const intro = ease(INSTRUMENT_STATE.intro);

    if (group.current) {
      group.current.rotation.y = THREE.MathUtils.damp(
        group.current.rotation.y,
        -0.32 + Math.sin(elapsed * 0.07) * 0.1 + progress * 0.4,
        2.4,
        delta,
      );
      group.current.rotation.x = THREE.MathUtils.damp(
        group.current.rotation.x,
        0.06 + Math.sin(elapsed * 0.1) * 0.016 + progress * 0.05,
        2.4,
        delta,
      );
      group.current.position.y = Math.sin(elapsed * 0.15) * 0.06 + progress * 0.16;
      group.current.scale.setScalar(0.93 + intro * 0.02);
    }

    state.camera.position.x = THREE.MathUtils.damp(
      state.camera.position.x,
      THREE.MathUtils.lerp(0.72, 0.28, intro) + Math.sin(elapsed * 0.05) * 0.04,
      1.8,
      delta,
    );
    state.camera.position.y = THREE.MathUtils.damp(
      state.camera.position.y,
      THREE.MathUtils.lerp(0.52, 0.2, intro) + progress * 0.2,
      2,
      delta,
    );
    state.camera.position.z = THREE.MathUtils.damp(
      state.camera.position.z,
      THREE.MathUtils.lerp(11.4, 8.95, intro) - progress * 0.9,
      2,
      delta,
    );
    state.camera.lookAt(0, 0, 0);
  });

  return (
    <group ref={group} rotation={[0.06, -0.32, -0.04]}>
      <Glow />
      <mesh position={[0, 0, -1.85]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[2.9, 2.9, 0.12, 96]} />
        <meshStandardMaterial color="#0a0d10" metalness={0.5} roughness={0.56} />
      </mesh>
      <IntroGroup from={[0, 0, -2.2]} rotationFrom={[0, 0, 0.22]}>
        <RearStructure />
      </IntroGroup>
      <Orbit />
      <Core />
      <IntroGroup from={[0, 0, -1.8]} rotationFrom={[0, 0, -0.5]} scrollShift={[0.2, 0, 0]}>
        <MeridianPlates />
        <IrisLayer
          count={12}
          inner={1.52}
          outer={2.42}
          span={(Math.PI * 2 * 0.76) / 12}
          z={-0.32}
          speed={0.026}
          offset={0.1}
          scrollFactor={0.3}
          color="#2b3238"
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
          color="#363e45"
        />
      </IntroGroup>
      <ApertureRings />
      <IntroGroup from={[0, 0, 0.9]} rotationFrom={[0, -0.26, 0.08]} delay={0.12} scrollShift={[-0.26, 0, 0]}>
        <RailAssembly />
      </IntroGroup>
      <IntroGroup from={[0, -0.5, -1.4]} rotationFrom={[0, 0, -0.45]} delay={0.1}>
        <VMark />
      </IntroGroup>
    </group>
  );
}

function ReadySignal({ onReady }: { onReady?: () => void }) {
  const elapsed = useRef(0);
  const fired = useRef(false);

  useFrame((_state, delta) => {
    if (fired.current) return;
    elapsed.current += delta;
    if (elapsed.current >= 0.55) {
      fired.current = true;
      onReady?.();
    }
  });

  return null;
}

function SceneContents() {
  return (
    <>
      <ambientLight intensity={0.42} />
      <directionalLight position={[4, 6, 5]} intensity={3.5} color="#eef3f7" />
      <directionalLight position={[-5, 2, -2]} intensity={2.2} color="#a2adb6" />
      <pointLight position={[0, 2.6, 5]} intensity={7} distance={12} color="#f4f6f8" />
      <pointLight position={[4.6, 1, 3]} intensity={15} distance={9} color={EMBER} />
      <pointLight position={[-4, -1.5, 2]} intensity={6} distance={8} color="#aeb8c0" />
      <pointLight position={[0, 0, -2]} intensity={7} distance={7} color={EMBER} />
      <spotLight position={[0, 5.2, 3.6]} angle={0.62} penumbra={1} intensity={18} distance={16} color="#e6edf2" />
      <IntroClock />
      <Rig />
      <Environment resolution={192}>
        <Lightformer form="rect" intensity={4.4} color="#ffffff" position={[0, 5, 4]} scale={[10, 3, 1]} />
        <Lightformer form="rect" intensity={2.7} color="#cbd3d9" position={[-6, 0, 2]} scale={[3, 8, 1]} />
        <Lightformer form="rect" intensity={2.6} color={EMBER} position={[6, -1, 1]} scale={[2, 6, 1]} />
        <Lightformer form="rect" intensity={1.4} color="#e8edf2" position={[0, -5, 2]} scale={[8, 1, 1]} />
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
      camera={{ position: [0.72, 0.52, 11.4], fov: 32 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      style={{ pointerEvents: 'none' }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        gl.toneMappingExposure = 1.08;
      }}
    >
      <Suspense fallback={null}>
        <SceneContents />
        <ReadySignal onReady={onReady} />
      </Suspense>
    </Canvas>
  );
}
