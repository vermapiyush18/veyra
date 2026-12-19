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
  useRootMotion,
  type SceneProps,
} from './site-environment-parts';

/* ----------------------------------------------------------- article / lens */

const READING_SHEETS = [
  { x: -1.08, y: 0.56, z: -0.3, w: 1.0, h: 1.3, ry: 0.35, rz: 0, color: '#82ddf0', accent: '#72d9f2', opacity: 0.28, delay: 0.06, lines: 4, lite: true },
  { x: 1.08, y: 0.36, z: -0.16, w: 0.96, h: 1.22, ry: -0.3, rz: 0, color: '#9b8bdf', accent: '#cf7da3', opacity: 0.25, delay: 0.12, lines: 3, lite: true },
  { x: 0.98, y: -0.84, z: 0.38, w: 1.1, h: 0.94, ry: -0.14, rz: -0.08, color: '#72d9f2', accent: '#36d8be', opacity: 0.22, delay: 0.18, lines: 2, lite: true },
  { x: -1.4, y: -0.7, z: -0.5, w: 0.94, h: 1.08, ry: 0.48, rz: 0.04, color: '#9b8bdf', accent: '#82ddf0', opacity: 0.2, delay: 0.24, lines: 3, lite: false },
] as const;

const READING_CURVE = new THREE.QuadraticBezierCurve3(
  new THREE.Vector3(-2.22, 1.16, 0.02),
  new THREE.Vector3(-0.5, 0.44, 1.04),
  new THREE.Vector3(2.12, -0.88, 0.12),
);

export function ArticleEnvironmentScene({ quality }: SceneProps) {
  const envRef = useEnvRef();
  const lite = quality === 'lite';
  const root = useRef<THREE.Group>(null);
  const prism = useRef<THREE.Group>(null);
  const focal = useRef<THREE.Mesh>(null);
  const packet = useRef<THREE.Mesh>(null);
  const sheetRefs = useRef<Array<THREE.Group | null>>([]);
  const sheets = lite ? READING_SHEETS.filter((sheet) => sheet.lite) : READING_SHEETS;
  useRootMotion(root, { rotate: 0.07, tilt: 0.04, scrollYaw: 0.15, scrollDepth: 0.28 });

  useFrame(() => {
    const runtime = envRef.current;
    const { t, intro, scroll, pointerX } = runtime;

    sheetRefs.current.forEach((sheet, index) => {
      if (!sheet) return;
      const base = sheets[index];
      if (!base) return;
      const progress = reveal(intro, base.delay);
      const depth = (index % 2 === 0 ? 1 : -1) * (0.7 + index * 0.14);
      sheet.position.set(
        base.x + (scroll - 0.5) * 0.12 * depth,
        base.y - (1 - progress) * 0.6 + Math.sin(t * 0.19 + index * 1.2) * 0.045,
        base.z + (scroll - 0.5) * 0.26 * depth,
      );
      sheet.rotation.y = base.ry + Math.sin(t * 0.14 + index * 0.8) * 0.045 + pointerX * 0.03;
      sheet.rotation.z = base.rz + Math.sin(t * 0.17 + index) * 0.012;
      sheet.scale.setScalar(0.88 + progress * 0.12);
    });

    if (prism.current) {
      const progress = reveal(intro, 0.02);
      prism.current.rotation.x = 0.16 + Math.sin(t * 0.12) * 0.06 + pointerX * 0.04;
      prism.current.rotation.y = 0.2 + Math.sin(t * 0.16) * 0.25 + (scroll - 0.5) * 0.55;
      prism.current.rotation.z = 0.58 + scroll * 0.16;
      prism.current.position.y = 0.14 - (1 - progress) * 0.4 + Math.sin(t * 0.2) * 0.035;
      prism.current.scale.setScalar(0.74 + progress * 0.26);
    }
    if (focal.current) {
      const progress = reveal(intro, 0.12);
      focal.current.scale.setScalar((0.68 + Math.sin(t * 0.95) * 0.12) * progress);
      focal.current.rotation.y = t * 0.5;
    }
    if (packet.current) {
      const fraction = (t * 0.14 + scroll * 0.08) % 1;
      READING_CURVE.getPoint(fraction, packet.current.position);
      const fade = Math.sin(Math.PI * fraction);
      packet.current.scale.setScalar((0.36 + fade * 0.82) * reveal(intro, 0.2));
      const material = packet.current.material as THREE.MeshBasicMaterial;
      material.opacity = 0.18 + fade * 0.75;
    }
  });

  return (
    <group ref={root}>
      {/* Refracted light paths */}
      <LightBeam from={[-2.22, 1.16, 0.02]} to={[0.15, 0.14, 0.48]} color="#36d8be" opacity={0.38} thickness={0.011} />
      <LightBeam from={[0.15, 0.14, 0.48]} to={[2.12, -0.88, 0.12]} color="#72d9f2" opacity={0.34} thickness={0.011} />
      <LightBeam from={[-2.0, -0.82, 0.0]} to={[0.15, 0.14, 0.48]} color="#9078c5" opacity={0.24} thickness={0.008} />
      <LightBeam from={[0.15, 0.14, 0.48]} to={[-0.56, 0.3, 0.2]} color="#cf7da3" opacity={0.2} thickness={0.007} />

      {/* Tilted translucent prism lens */}
      <group ref={prism} position={[0.15, 0.14, 0.16]} rotation={[0.16, 0.2, 0.58]}>
        <mesh>
          <cylinderGeometry args={[0.52, 0.52, 1.52, 3, 1]} />
          <meshPhysicalMaterial
            color="#9078c5"
            transparent
            opacity={0.34}
            roughness={0.06}
            metalness={0.14}
            clearcoat={1}
            clearcoatRoughness={0.08}
            envMapIntensity={2}
            flatShading
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
        <mesh>
          <cylinderGeometry args={[0.29, 0.29, 1.68, 3, 1]} />
          <meshPhysicalMaterial
            color="#82ddf0"
            transparent
            opacity={0.24}
            roughness={0.05}
            metalness={0.2}
            clearcoat={1}
            envMapIntensity={2}
            flatShading
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
        <mesh>
          <cylinderGeometry args={[0.028, 0.028, 1.5, 6, 1]} />
          <meshBasicMaterial color="#d8fff6" transparent opacity={0.55} toneMapped={false} depthWrite={false} />
        </mesh>
      </group>

      {/* Floating reading sheets */}
      {sheets.map((sheet, index) => (
        <group
          key={sheet.x}
          ref={(node) => {
            sheetRefs.current[index] = node;
          }}
          position={[sheet.x, sheet.y, sheet.z]}
          rotation={[0, sheet.ry, sheet.rz]}
        >
          <GlassSlab
            size={[sheet.w, sheet.h, 0.026]}
            color={sheet.color}
            opacity={sheet.opacity}
            stripColor={sheet.accent}
            stripSide={index % 2 === 0 ? 'right' : 'left'}
            stripOpacity={0.62}
          >
            <RuleLines
              width={sheet.w * 0.64}
              count={lite ? Math.min(2, sheet.lines) : sheet.lines}
              position={[-sheet.w * 0.08, sheet.h * 0.04, 0.024]}
              gap={0.13}
              opacity={0.28}
            />
            <mesh position={[sheet.w * 0.3, sheet.h * 0.34, 0.028]}>
              <boxGeometry args={[0.07, 0.07, 0.012]} />
              <meshBasicMaterial color={sheet.accent} toneMapped={false} />
            </mesh>
          </GlassSlab>
        </group>
      ))}

      {/* Focal point and beam packet */}
      <mesh ref={focal} position={[0.15, 0.14, 0.48]}>
        <icosahedronGeometry args={[0.1, 1]} />
        <meshBasicMaterial color="#eafff9" toneMapped={false} />
      </mesh>
      <mesh ref={packet} position={[-1.8, 0.9, 0]}>
        <sphereGeometry args={[0.055, 12, 10]} />
        <meshBasicMaterial color="#b8fff0" transparent opacity={0.5} toneMapped={false} depthWrite={false} />
      </mesh>

      <SignalNode position={[-2.08, 1.28, 0.1]} color="#36d8be" radius={0.032} />
      <SignalNode position={[2.0, 0.88, 0.12]} color="#9078c5" radius={0.03} />
      <EnvGlow color="#9078c5" position={[0, 0.08, -0.1]} scale={2.75} opacity={0.27} speed={0.52} />
      <EnvGlow color="#36d8be" position={[0.15, 0.14, 0.5]} scale={1.6} opacity={0.34} speed={0.86} phase={1.2} />
      <EnvDust color="#9b8bdf" count={lite ? 18 : 32} radius={3.2} seed={71} opacity={0.28} />
    </group>
  );
}

/* --------------------------------------------------------- profile / matrix */

const PROFILE_FRAMES = [
  { size: 3.05, thickness: 0.06, color: '#c7b38b', tilt: [0.42, 0.58, 0.22] as const, speed: 0.06, delay: 0.04, lite: true },
  { size: 2.42, thickness: 0.05, color: '#9078c5', tilt: [-0.35, 0.76, -0.32] as const, speed: -0.085, delay: 0.1, lite: true },
  { size: 1.8, thickness: 0.042, color: '#c7b38b', tilt: [0.3, -0.5, 0.48] as const, speed: 0.11, delay: 0.16, lite: false },
  { size: 1.26, thickness: 0.036, color: '#82ddf0', tilt: [-0.22, 0.42, -0.16] as const, speed: -0.13, delay: 0.22, lite: false },
];

export function ProfileEnvironmentScene({ quality }: SceneProps) {
  const envRef = useEnvRef();
  const lite = quality === 'lite';
  const root = useRef<THREE.Group>(null);
  const crystal = useRef<THREE.Group>(null);
  const innerCrystal = useRef<THREE.Mesh>(null);
  const signal = useRef<THREE.Group>(null);
  const frameRefs = useRef<Array<THREE.Group | null>>([]);
  const frames = lite ? PROFILE_FRAMES.filter((frame) => frame.lite) : PROFILE_FRAMES;
  useRootMotion(root, { rotate: 0.07, tilt: 0.04, scrollYaw: 0.2, scrollDepth: 0.25 });

  useFrame(() => {
    const runtime = envRef.current;
    const { t, intro, scroll, pointerX } = runtime;

    frameRefs.current.forEach((frame, index) => {
      if (!frame) return;
      const base = frames[index];
      if (!base) return;
      const progress = reveal(intro, base.delay);
      frame.rotation.x = base.tilt[0] + Math.sin(t * 0.14 + index) * 0.04 + (scroll - 0.5) * 0.1;
      frame.rotation.y = base.tilt[1] + t * base.speed * 0.8 + (scroll - 0.5) * 0.38 + pointerX * 0.04;
      frame.rotation.z = base.tilt[2] + t * base.speed * 1.35 + scroll * base.speed * 2.4;
      frame.position.z = -index * 0.15 + (scroll - 0.5) * 0.12 * (index - 1.5);
      frame.scale.setScalar(0.7 + progress * 0.3 + scroll * 0.025);
    });

    if (crystal.current) {
      const progress = reveal(intro, 0);
      crystal.current.rotation.y = t * 0.22 + scroll * 1.45;
      crystal.current.rotation.x = Math.sin(t * 0.14) * 0.1 + (scroll - 0.5) * 0.2;
      crystal.current.scale.setScalar(0.7 + progress * 0.3);
      crystal.current.position.y = 0.04 + Math.sin(t * 0.21) * 0.035;
    }
    if (innerCrystal.current) {
      innerCrystal.current.rotation.y = -t * 0.42;
      innerCrystal.current.scale.setScalar(1 + Math.sin(t * 0.78) * 0.055);
    }
    if (signal.current) {
      signal.current.rotation.y = t * 0.5 + scroll * 2.0;
      signal.current.rotation.x = Math.sin(t * 0.22) * 0.25;
    }
  });

  return (
    <group ref={root}>
      {/* Nested diagonal square matrix */}
      {frames.map((frame, index) => (
        <group
          key={frame.size}
          ref={(node) => {
            frameRefs.current[index] = node;
          }}
          position={[0, 0.04, -index * 0.15]}
          rotation={[...frame.tilt]}
        >
          <RectFrame width={frame.size} height={frame.size} thickness={frame.thickness} depth={0.055} color={frame.color} />
          {index === 0 && (
            <>
              <RectFrame
                width={frame.size - 0.16}
                height={frame.size - 0.16}
                thickness={0.01}
                depth={0.012}
                position={[0, 0, 0.04]}
                color="#82ddf0"
                metal={false}
                opacity={0.34}
              />
              {[
                [-1, -1],
                [1, -1],
                [1, 1],
                [-1, 1],
              ].map(([sx, sy]) => (
                <SignalNode
                  key={`${sx}-${sy}`}
                  position={[(sx * frame.size) / 2, (sy * frame.size) / 2, 0.04]}
                  color={sx === sy ? '#36d8be' : '#d6c6a3'}
                  radius={0.04}
                  metalColor="#5c696b"
                />
              ))}
            </>
          )}
        </group>
      ))}

      {/* Champagne / violet crystal */}
      <group ref={crystal} position={[0, 0.04, 0.12]}>
        <mesh scale={[0.72, 1.06, 0.72]}>
          <octahedronGeometry args={[0.56, 0]} />
          <meshPhysicalMaterial
            color="#d6c6a3"
            metalness={0.68}
            roughness={0.22}
            clearcoat={0.85}
            clearcoatRoughness={0.16}
            envMapIntensity={1.8}
            flatShading
          />
        </mesh>
        <mesh ref={innerCrystal} scale={[0.7, 1.08, 0.7]}>
          <octahedronGeometry args={[0.38, 0]} />
          <meshPhysicalMaterial
            color="#9078c5"
            transparent
            opacity={0.56}
            roughness={0.06}
            metalness={0.22}
            clearcoat={1}
            envMapIntensity={2}
            flatShading
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[0, 0, 0.25]}>
          <octahedronGeometry args={[0.065, 0]} />
          <meshBasicMaterial color="#d8fff6" toneMapped={false} />
        </mesh>
      </group>

      {/* Orbiting emerald signal dot */}
      <group ref={signal} position={[0, 0.04, 0.12]}>
        <SignalNode position={[0.78, 0.24, 0.22]} color="#36d8be" radius={0.05} />
      </group>

      <LightBeam from={[-2.2, -1.8, -0.2]} to={[2.2, 1.8, -0.2]} color={IVORY} opacity={0.12} thickness={0.008} />
      <EnvGlow color="#9078c5" position={[0, 0.04, -0.12]} scale={2.7} opacity={0.26} speed={0.52} />
      <EnvGlow color="#d6c6a3" position={[0, 0.04, 0.28]} scale={1.45} opacity={0.25} speed={0.76} phase={1.1} />
      <EnvDust color="#d6c6a3" count={lite ? 16 : 28} radius={3.2} seed={73} opacity={0.26} />
    </group>
  );
}

/* ------------------------------------------------------------ 404 / beacon */

const DEBRIS = [
  { position: [-1.94, 1.18, 0.22] as const, size: 0.17, color: '#72d9f2', metal: false, rotation: [0.4, 0.3, 0.2] as const },
  { position: [1.92, 0.86, -0.12] as const, size: 0.13, color: '#9078c5', metal: true, rotation: [0.2, 0.7, 0.4] as const },
  { position: [-1.56, -1.26, 0.34] as const, size: 0.11, color: '#f1ece2', metal: true, rotation: [0.7, 0.2, 0.5] as const },
  { position: [1.64, -1.34, 0.16] as const, size: 0.2, color: '#82ddf0', metal: false, rotation: [0.3, 0.5, -0.3] as const },
  { position: [0.46, 1.72, -0.24] as const, size: 0.15, color: '#cf7da3', metal: false, rotation: [-0.4, 0.2, 0.6] as const },
  { position: [-0.72, -1.64, -0.18] as const, size: 0.12, color: '#72d9f2', metal: true, rotation: [0.5, -0.3, 0.2] as const },
  { position: [2.1, 0.06, 0.38] as const, size: 0.09, color: '#d6c6a3', metal: true, rotation: [0.2, 0.4, -0.5] as const },
  { position: [-2.18, 0.06, -0.16] as const, size: 0.14, color: '#9078c5', metal: false, rotation: [0.6, 0.1, 0.3] as const },
];

const NOT_FOUND_ARCS = [
  { radius: 1.86, tube: 0.022, color: '#72d9f2', metal: false, opacity: 0.54, arc: Math.PI * 0.66, tilt: [0.32, 0.22, 0.3] as const, speed: 0.07, scroll: 0.6 },
  { radius: 1.58, tube: 0.058, color: '#4f5c5e', metal: true, opacity: 1, arc: Math.PI * 0.48, tilt: [-0.42, 0.35, 1.5] as const, speed: -0.09, scroll: 0.4 },
  { radius: 2.14, tube: 0.012, color: '#9078c5', metal: false, opacity: 0.4, arc: Math.PI * 0.38, tilt: [0.52, -0.28, 3.0] as const, speed: 0.05, scroll: 0.8 },
];

export function NotFoundEnvironmentScene({ quality }: SceneProps) {
  const envRef = useEnvRef();
  const lite = quality === 'lite';
  const root = useRef<THREE.Group>(null);
  const shard = useRef<THREE.Group>(null);
  const beacon = useRef<THREE.Mesh>(null);
  const beaconShell = useRef<THREE.Mesh>(null);
  const debris = useRef<THREE.Group>(null);
  const arcRefs = useRef<Array<THREE.Group | null>>([]);
  const pieces = lite ? DEBRIS.slice(0, 5) : DEBRIS;
  useRootMotion(root, { rotate: 0.075, tilt: 0.045, scrollYaw: 0.18, scrollDepth: 0.28 });

  useFrame(() => {
    const runtime = envRef.current;
    const { t, intro, scroll } = runtime;

    if (shard.current) {
      const progress = reveal(intro, 0.03);
      shard.current.rotation.z = 0.42 + Math.sin(t * 0.22) * 0.09 + (scroll - 0.5) * 0.26;
      shard.current.rotation.x = 0.24 + Math.sin(t * 0.17) * 0.05;
      shard.current.rotation.y = 0.18 + t * 0.06 + scroll * 0.5;
      shard.current.position.y = 0.06 - (1 - progress) * 0.54 + Math.sin(t * 0.26) * 0.04;
      shard.current.scale.setScalar(0.78 + progress * 0.22);
    }
    if (beacon.current) {
      const progress = reveal(intro, 0.1);
      beacon.current.scale.setScalar((0.78 + Math.sin(t * 1.1) * 0.16) * progress);
      beacon.current.rotation.y = t * 0.5;
    }
    if (beaconShell.current) {
      beaconShell.current.scale.setScalar(0.86 + Math.sin(t * 0.62) * 0.08);
      beaconShell.current.rotation.y = -t * 0.25;
      beaconShell.current.rotation.x = t * 0.16;
    }
    if (debris.current) {
      debris.current.rotation.y = -t * 0.035 - scroll * 0.45;
      debris.current.rotation.x = Math.sin(t * 0.12) * 0.08 + (scroll - 0.5) * 0.12;
      debris.current.position.y = Math.sin(t * 0.18) * 0.04;
    }
    arcRefs.current.forEach((arc, index) => {
      if (!arc) return;
      const base = NOT_FOUND_ARCS[index];
      if (!base) return;
      const progress = reveal(intro, 0.04 + index * 0.06);
      arc.rotation.x = base.tilt[0] + Math.sin(t * 0.12 + index * 0.8) * 0.08 + (scroll - 0.5) * 0.12;
      arc.rotation.y = base.tilt[1] + t * base.speed * 0.7 + scroll * 0.22;
      arc.rotation.z = base.tilt[2] + t * base.speed + scroll * base.scroll;
      arc.scale.setScalar(0.72 + progress * 0.28);
    });
  });

  return (
    <group ref={root}>
      {/* Broken orbital arcs */}
      {NOT_FOUND_ARCS.map((arc, index) => (
        <group
          key={arc.radius}
          ref={(node) => {
            arcRefs.current[index] = node;
          }}
          position={[0.04, 0.04, -0.1]}
          rotation={[...arc.tilt]}
        >
          <OrbitRing
            radius={arc.radius}
            tube={arc.tube}
            color={arc.color}
            metal={arc.metal}
            opacity={arc.opacity}
            arc={arc.arc}
            lite={lite}
          />
          {index === 0 && (
            <SignalNode
              position={[Math.cos(arc.arc) * arc.radius, Math.sin(arc.arc) * arc.radius, 0]}
              color="#72d9f2"
              radius={0.042}
            />
          )}
        </group>
      ))}

      {/* Off-axis shard */}
      <group ref={shard} position={[0.18, 0.06, 0.18]} rotation={[0.24, 0.18, 0.42]}>
        <mesh scale={[0.9, 1, 0.58]}>
          <cylinderGeometry args={[0.02, 0.4, 1.86, 4, 1]} />
          <meshPhysicalMaterial
            color="#82ddf0"
            transparent
            opacity={0.48}
            roughness={0.06}
            metalness={0.2}
            clearcoat={1}
            clearcoatRoughness={0.08}
            envMapIntensity={2}
            flatShading
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[0.5, 0.26, -0.2]} rotation={[0.2, 0.3, 0.7]} scale={[0.88, 1, 0.6]}>
          <cylinderGeometry args={[0.02, 0.23, 1.04, 4, 1]} />
          <meshPhysicalMaterial
            color="#9078c5"
            transparent
            opacity={0.5}
            roughness={0.07}
            metalness={0.24}
            clearcoat={1}
            envMapIntensity={1.9}
            flatShading
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[0, -0.18, 0.16]} rotation={[0, 0, 0.02]}>
          <cylinderGeometry args={[0.012, 0.11, 1.15, 4, 1]} />
          <meshStandardMaterial color="#d6c6a3" metalness={0.82} roughness={0.22} envMapIntensity={1.7} flatShading />
        </mesh>
      </group>

      {/* Debris field */}
      <group ref={debris}>
        {pieces.map((piece, index) => (
          <mesh key={index} position={[...piece.position]} rotation={[...piece.rotation]}>
            {piece.metal ? (
              <boxGeometry args={[piece.size, piece.size * 0.72, piece.size]} />
            ) : (
              <octahedronGeometry args={[piece.size * 0.72, 0]} />
            )}
            {piece.metal ? (
              <meshStandardMaterial color={piece.color} metalness={0.84} roughness={0.26} envMapIntensity={1.6} flatShading />
            ) : (
              <meshPhysicalMaterial
                color={piece.color}
                transparent
                opacity={0.52}
                roughness={0.07}
                metalness={0.18}
                clearcoat={1}
                envMapIntensity={1.9}
                flatShading
                depthWrite={false}
              />
            )}
          </mesh>
        ))}
      </group>

      {/* Beacon */}
      <mesh ref={beaconShell} position={[0.16, 0.14, 0.46]}>
        <sphereGeometry args={[0.21, 20, 16]} />
        <meshPhysicalMaterial
          color="#36d8be"
          transparent
          opacity={0.42}
          roughness={0.05}
          metalness={0.16}
          clearcoat={1}
          envMapIntensity={2}
          depthWrite={false}
        />
      </mesh>
      <mesh ref={beacon} position={[0.16, 0.14, 0.46]}>
        <octahedronGeometry args={[0.105, 0]} />
        <meshBasicMaterial color="#d8fff6" toneMapped={false} />
      </mesh>

      <LightBeam from={[-2.2, 0.14, 0.4]} to={[-1.5, 0.14, 0.4]} color={IVORY} opacity={0.2} thickness={0.008} />
      <LightBeam from={[1.8, 0.14, 0.4]} to={[2.4, 0.14, 0.4]} color={IVORY} opacity={0.2} thickness={0.008} />
      <SignalNode position={[-1.78, -1.18, 0.12]} color="#9088d8" radius={0.034} />
      <EnvGlow color="#72d9f2" position={[0.1, 0.1, 0.4]} scale={2.05} opacity={0.36} speed={0.68} />
      <EnvGlow color="#9078c5" position={[0, 0.04, -0.12]} scale={2.75} opacity={0.25} speed={0.5} phase={1.2} />
      <EnvDust color="#82ddf0" count={lite ? 18 : 30} radius={3.2} seed={79} opacity={0.27} />
    </group>
  );
}
