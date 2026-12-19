'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { EnvDust, EnvGlow, reveal, useEnvRef } from './site-environment-runtime';
import {
  GlassSlab,
  IVORY,
  LightBeam,
  OrbitRing,
  RectFrame,
  RuleLines,
  SignalNode,
  metalMaterialProps,
  useRootMotion,
  type SceneProps,
} from './site-environment-parts';

/* --------------------------------------------------------- about / archive */

const ABOUT_PLATES = [
  { x: -1.26, y: 0.26, z: 0.04, w: 0.96, h: 1.64, ry: -0.42, side: -1, color: '#9b8bdf', delay: 0.1 },
  { x: -1.66, y: 0.0, z: -0.4, w: 0.82, h: 1.38, ry: -0.68, side: -1, color: '#82ddf0', delay: 0.17 },
  { x: 1.24, y: 0.22, z: 0.08, w: 0.92, h: 1.6, ry: 0.44, side: 1, color: '#cf7da3', delay: 0.13 },
  { x: 1.66, y: -0.04, z: -0.38, w: 0.8, h: 1.34, ry: 0.7, side: 1, color: '#9b8bdf', delay: 0.2 },
] as const;

export function AboutEnvironmentScene({ quality }: SceneProps) {
  const envRef = useEnvRef();
  const lite = quality === 'lite';
  const root = useRef<THREE.Group>(null);
  const monolith = useRef<THREE.Group>(null);
  const inner = useRef<THREE.Mesh>(null);
  const sweep = useRef<THREE.Mesh>(null);
  const outerArc = useRef<THREE.Group>(null);
  const innerArc = useRef<THREE.Group>(null);
  const plateRefs = useRef<Array<THREE.Group | null>>([]);
  const plates = lite ? ABOUT_PLATES.filter((_, index) => index === 0 || index === 2) : ABOUT_PLATES;
  useRootMotion(root, { rotate: 0.065, tilt: 0.04, scrollYaw: 0.18, scrollDepth: 0.28 });

  useFrame((_state, delta) => {
    const dt = Math.min(0.05, Math.max(0.001, delta));
    const runtime = envRef.current;
    const { t, intro, scroll, pointerX } = runtime;

    plateRefs.current.forEach((plate, index) => {
      if (!plate) return;
      const base = plates[index];
      if (!base) return;
      const progress = reveal(intro, base.delay);
      plate.position.set(
        base.x - base.side * (1 - progress) * 0.32 + pointerX * 0.03 * base.side,
        base.y + Math.sin(t * 0.24 + index * 0.9) * 0.025,
        base.z + (scroll - 0.5) * 0.26 * base.side * 0.5,
      );
      plate.rotation.y = THREE.MathUtils.damp(
        plate.rotation.y,
        base.ry + base.side * (1 - progress) * 0.95 + (scroll - 0.5) * 0.16,
        2.2,
        dt,
      );
      plate.rotation.x = Math.sin(t * 0.18 + index) * 0.025;
      plate.scale.setScalar(0.86 + progress * 0.14);
    });

    if (monolith.current) {
      const progress = reveal(intro, 0);
      monolith.current.rotation.y = t * 0.16 + scroll * 1.15;
      monolith.current.rotation.x = Math.sin(t * 0.13) * 0.06 + (scroll - 0.5) * 0.12;
      monolith.current.position.y = 0.02 + Math.sin(t * 0.22) * 0.035;
      monolith.current.scale.setScalar(0.7 + progress * 0.3);
    }
    if (inner.current) {
      inner.current.scale.setScalar(1 + Math.sin(t * 0.8) * 0.07);
    }
    if (outerArc.current) {
      outerArc.current.rotation.z = t * 0.04 + scroll * 0.52;
      outerArc.current.rotation.y = (scroll - 0.5) * 0.24;
    }
    if (innerArc.current) {
      innerArc.current.rotation.z = -t * 0.06 - scroll * 0.36;
      innerArc.current.rotation.x = Math.sin(t * 0.12) * 0.08;
    }
    if (sweep.current) {
      sweep.current.position.y = Math.sin(t * 0.28) * 1.05 + (scroll - 0.5) * 0.5;
      const material = sweep.current.material as THREE.MeshBasicMaterial;
      material.opacity = (0.14 + Math.sin(t * 0.4) * 0.04) * reveal(intro, 0.2);
    }
  });

  return (
    <group ref={root}>
      {/* Unfolding archival metal plates */}
      {plates.map((plate, index) => (
        <group
          key={plate.x}
          ref={(node) => {
            plateRefs.current[index] = node;
          }}
          position={[plate.x, plate.y, plate.z]}
          rotation={[0, plate.ry, 0]}
        >
          <RectFrame width={plate.w} height={plate.h} thickness={0.045} depth={0.05} color="#c7b38b" />
          <GlassSlab
            size={[plate.w - 0.14, plate.h - 0.14, 0.028]}
            color={plate.color}
            opacity={0.28}
            stripSide={plate.side < 0 ? 'right' : 'left'}
            stripColor={plate.side < 0 ? '#72d9f2' : '#cf7da3'}
            stripOpacity={0.5}
          >
            <RuleLines
              width={(plate.w - 0.14) * 0.56}
              count={2}
              position={[0, 0.18, 0.024]}
              gap={0.1}
              opacity={0.26}
            />
            <mesh position={[0, -plate.h * 0.27, 0.026]}>
              <boxGeometry args={[0.07, 0.07, 0.012]} />
              <meshBasicMaterial color="#d6c6a3" transparent opacity={0.7} toneMapped={false} />
            </mesh>
          </GlassSlab>
        </group>
      ))}

      {/* Armillary degree arcs */}
      <group ref={outerArc} position={[0, 0.02, -0.1]}>
        <OrbitRing
          radius={2.04}
          tube={0.02}
          color="#c7b38b"
          arc={Math.PI * 1.42}
          rotation={[0.36, 0.2, 0.4]}
          lite={lite}
        />
        <OrbitRing
          radius={2.26}
          tube={0.01}
          color="#cf7da3"
          metal={false}
          opacity={0.35}
          arc={Math.PI * 1.1}
          rotation={[-0.4, -0.25, 1.3]}
          lite={lite}
        />
        {Array.from({ length: lite ? 4 : 8 }, (_, index) => {
          const angle = (index / (lite ? 4 : 8)) * Math.PI * 2;
          return (
            <mesh key={index} position={[Math.cos(angle) * 2.04, Math.sin(angle) * 2.04, 0]}>
              <boxGeometry args={[0.035, 0.11, 0.025]} />
              <meshBasicMaterial color="#d6c6a3" transparent opacity={0.5} toneMapped={false} />
            </mesh>
          );
        }).slice(0, lite ? 4 : 8)}
      </group>
      <group ref={innerArc} position={[0, 0.02, -0.1]}>
        <OrbitRing
          radius={1.66}
          tube={0.014}
          color="#9078c5"
          metal={false}
          opacity={0.42}
          arc={Math.PI * 1.35}
          rotation={[-0.75, 0.32, 0.2]}
          lite={lite}
        />
        <OrbitRing
          radius={1.5}
          tube={0.018}
          color="#f1ece2"
          metal={false}
          opacity={0.2}
          arc={Math.PI * 0.7}
          rotation={[0.95, -0.42, 0.4]}
          lite={lite}
        />
      </group>

      {/* Champagne faceted monolith */}
      <group ref={monolith} position={[0, 0.02, 0.02]}>
        <mesh scale={[0.64, 1.42, 0.64]}>
          <octahedronGeometry args={[0.68, 0]} />
          <meshPhysicalMaterial
            color="#d6c6a3"
            metalness={0.74}
            roughness={0.2}
            clearcoat={0.8}
            clearcoatRoughness={0.18}
            envMapIntensity={1.85}
            flatShading
          />
        </mesh>
        <mesh scale={[0.38, 0.96, 0.38]}>
          <octahedronGeometry args={[0.6, 0]} />
          <meshPhysicalMaterial
            color="#cf7da3"
            transparent
            opacity={0.38}
            roughness={0.08}
            metalness={0.3}
            clearcoat={1}
            envMapIntensity={1.7}
            flatShading
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[0, 0, 0.46]}>
          <boxGeometry args={[0.014, 1.5, 0.014]} />
          <meshBasicMaterial color="#20b89a" transparent opacity={0.75} toneMapped={false} />
        </mesh>
        <mesh ref={inner} position={[0, 0, 0.46]}>
          <octahedronGeometry args={[0.085, 0]} />
          <meshBasicMaterial color="#eafff9" toneMapped={false} />
        </mesh>
      </group>

      {/* Sweeping champagne light band */}
      <mesh ref={sweep} position={[0, 0, 0.56]} rotation={[0, 0, -0.34]}>
        <boxGeometry args={[3.8, 0.016, 0.012]} />
        <meshBasicMaterial color="#f0e2c2" transparent opacity={0.14} toneMapped={false} depthWrite={false} />
      </mesh>

      <SignalNode position={[-2.0, 1.38, 0.46]} color="#d6c6a3" radius={0.032} />
      <SignalNode position={[2.04, -0.92, 0.3]} color="#cf7da3" radius={0.03} />
      <EnvGlow color="#d6c6a3" position={[0, 0.05, -0.05]} scale={2.65} opacity={0.24} speed={0.55} />
      <EnvGlow color="#20b89a" position={[0, 0.02, 0.45]} scale={1.25} opacity={0.3} speed={0.85} phase={1.1} />
      <EnvDust color="#d6c6a3" count={lite ? 16 : 30} radius={3.2} seed={29} opacity={0.26} />
    </group>
  );
}

/* ------------------------------------------------------- insights / lenses */

const INSIGHT_PANES = [
  { x: -0.56, y: 0.28, z: 0.14, w: 1.48, h: 1.9, ry: 0.26, rz: 0, color: '#9b8bdf', accent: '#72d9f2', opacity: 0.3, delay: 0.04, lines: 5 },
  { x: 0.76, y: 0.46, z: -0.24, w: 1.3, h: 1.64, ry: -0.22, rz: 0, color: '#82ddf0', accent: '#36d8be', opacity: 0.28, delay: 0.1, lines: 4 },
  { x: 0.98, y: -0.68, z: 0.34, w: 1.16, h: 1.18, ry: 0.12, rz: -0.12, color: '#9078c5', accent: '#cf7da3', opacity: 0.24, delay: 0.16, lines: 3 },
  { x: -1.5, y: -0.6, z: -0.46, w: 1.08, h: 1.36, ry: 0.46, rz: 0.05, color: '#72d9f2', accent: '#9b8bdf', opacity: 0.22, delay: 0.22, lines: 3 },
] as const;

const CONSTELLATION: Array<[number, number, number]> = [
  [-1.86, 0.98, -0.08],
  [-1.02, -0.18, 0.5],
  [0.18, 0.88, -0.3],
  [1.78, -0.52, -0.18],
  [0.06, -1.28, 0.42],
  [1.34, 1.16, 0.24],
];

const CONSTELLATION_LINKS: Array<[number, number]> = [
  [0, 1],
  [1, 2],
  [2, 3],
  [1, 4],
  [4, 5],
  [2, 5],
];

const PACKET_PATH = [0, 1, 4, 2, 3, 5];

export function InsightsEnvironmentScene({ quality }: SceneProps) {
  const envRef = useEnvRef();
  const lite = quality === 'lite';
  const root = useRef<THREE.Group>(null);
  const paneRefs = useRef<Array<THREE.Group | null>>([]);
  const packet = useRef<THREE.Mesh>(null);
  const focal = useRef<THREE.Mesh>(null);
  const panes = lite ? INSIGHT_PANES.slice(0, 3) : INSIGHT_PANES;
  useRootMotion(root, { rotate: 0.075, tilt: 0.04, scrollYaw: 0.15, scrollDepth: 0.3 });

  useFrame(() => {
    const runtime = envRef.current;
    const { t, intro, scroll, pointerX } = runtime;

    paneRefs.current.forEach((pane, index) => {
      if (!pane) return;
      const base = panes[index];
      if (!base) return;
      const progress = reveal(intro, base.delay);
      const depth = (index % 2 === 0 ? 1 : -1) * (0.7 + index * 0.16);
      pane.position.set(
        base.x + (scroll - 0.5) * 0.1 * depth,
        base.y - (1 - progress) * 0.62 + Math.sin(t * 0.2 + index * 1.3) * 0.045,
        base.z + (scroll - 0.5) * 0.28 * depth,
      );
      pane.rotation.y = base.ry + Math.sin(t * 0.15 + index * 0.8) * 0.04 + pointerX * 0.035;
      pane.rotation.z = base.rz + Math.sin(t * 0.18 + index) * 0.012;
      pane.scale.setScalar(0.88 + progress * 0.12);
    });

    if (packet.current) {
      const lead = (t * 0.11) % (PACKET_PATH.length - 1);
      const lower = Math.floor(lead);
      const fraction = lead - lower;
      const from = CONSTELLATION[PACKET_PATH[lower] ?? 0];
      const to = CONSTELLATION[PACKET_PATH[lower + 1] ?? 0];
      if (from && to) {
        packet.current.position.set(
          THREE.MathUtils.lerp(from[0], to[0], fraction),
          THREE.MathUtils.lerp(from[1], to[1], fraction),
          THREE.MathUtils.lerp(from[2], to[2], fraction) + 0.05,
        );
        packet.current.scale.setScalar((0.35 + Math.sin(Math.PI * fraction) * 0.8) * reveal(intro, 0.25));
        const material = packet.current.material as THREE.MeshBasicMaterial;
        material.opacity = 0.2 + Math.sin(Math.PI * fraction) * 0.75;
      }
    }
    if (focal.current) {
      focal.current.scale.setScalar((0.92 + Math.sin(t * 0.95) * 0.08) * reveal(intro, 0.12));
    }
  });

  return (
    <group ref={root}>
      {/* Constellation lattice */}
      {CONSTELLATION_LINKS.map(([fromIndex, toIndex], index) => {
        const from = CONSTELLATION[fromIndex];
        const to = CONSTELLATION[toIndex];
        if (!from || !to) return null;
        return (
          <LightBeam
            key={`${fromIndex}-${toIndex}`}
            from={from}
            to={to}
            color={index % 3 === 0 ? '#36d8be' : index % 3 === 1 ? '#9078c5' : '#72d9f2'}
            opacity={0.22}
            thickness={0.008}
          />
        );
      })}
      {CONSTELLATION.map(([x, y, z], index) => (
        <SignalNode
          key={`${x}-${y}`}
          position={[x, y, z]}
          color={index === 0 || index === 3 ? '#72d9f2' : index === 4 ? '#36d8be' : '#cf7da3'}
          radius={index === 2 ? 0.05 : 0.034}
          pulse={index === 2}
        />
      ))}

      {/* Layered editorial glass panes */}
      {panes.map((pane, index) => (
        <group
          key={pane.x}
          ref={(node) => {
            paneRefs.current[index] = node;
          }}
          position={[pane.x, pane.y, pane.z]}
          rotation={[0, pane.ry, pane.rz]}
        >
          <GlassSlab
            size={[pane.w, pane.h, 0.028]}
            color={pane.color}
            opacity={pane.opacity}
            stripColor={pane.accent}
            stripSide={index % 2 === 0 ? 'left' : 'right'}
            stripOpacity={0.66}
          >
            <RuleLines
              width={pane.w * 0.66}
              count={lite ? Math.min(3, pane.lines) : pane.lines}
              position={[-pane.w * 0.06, pane.h * 0.03, 0.024]}
              gap={0.13}
              opacity={0.3}
            />
            <mesh position={[pane.w * 0.3, pane.h * 0.35, 0.028]}>
              <boxGeometry args={[0.075, 0.075, 0.012]} />
              <meshBasicMaterial color={pane.accent} toneMapped={false} />
            </mesh>
            <mesh position={[0, -pane.h * 0.38, 0.026]}>
              <boxGeometry args={[pane.w * 0.54, 0.012, 0.006]} />
              <meshBasicMaterial color={IVORY} transparent opacity={0.2} toneMapped={false} />
            </mesh>
          </GlassSlab>
        </group>
      ))}

      {/* Focal emerald signal and travelling packet */}
      <mesh ref={focal} position={[0.2, 0.14, 0.58]}>
        <icosahedronGeometry args={[0.1, 1]} />
        <meshBasicMaterial color="#b8fff0" toneMapped={false} />
      </mesh>
      <mesh ref={packet} position={[-1.86, 0.98, 0]}>
        <sphereGeometry args={[0.055, 12, 10]} />
        <meshBasicMaterial color="#b8fff0" transparent opacity={0.5} toneMapped={false} depthWrite={false} />
      </mesh>

      <EnvGlow color="#9078c5" position={[0.2, 0.18, -0.08]} scale={2.75} opacity={0.28} speed={0.55} />
      <EnvGlow color="#36d8be" position={[0.2, 0.14, 0.58]} scale={1.45} opacity={0.32} speed={0.9} phase={0.8} />
      <EnvDust color="#9078c5" count={lite ? 18 : 32} radius={3.2} seed={31} opacity={0.28} />
    </group>
  );
}
