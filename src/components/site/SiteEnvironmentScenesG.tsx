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

/* ------------------------------------------------ project detail / chamber */

const CHAPTER_COUNT = 6;

export function ProjectDetailEnvironmentScene({ quality }: SceneProps) {
  const envRef = useEnvRef();
  const lite = quality === 'lite';
  const root = useRef<THREE.Group>(null);
  const slab = useRef<THREE.Group>(null);
  const sweep = useRef<THREE.Mesh>(null);
  const barRefs = useRef<Array<THREE.Mesh | null>>([]);
  const barMatRefs = useRef<Array<THREE.MeshBasicMaterial | null>>([]);
  useRootMotion(root, { rotate: 0.06, tilt: 0.035, scrollYaw: 0.14, scrollDepth: 0.26 });

  useFrame((_state, delta) => {
    const dt = Math.min(0.05, Math.max(0.001, delta));
    const runtime = envRef.current;
    const { t, intro, scroll, pointerX } = runtime;

    if (slab.current) {
      const progress = reveal(intro, 0.04);
      slab.current.position.y = 0.08 - (1 - progress) * 0.86 + Math.sin(t * 0.24) * 0.032;
      slab.current.rotation.y = Math.sin(t * 0.2) * 0.12 + (scroll - 0.5) * 0.34 + pointerX * 0.055;
      slab.current.rotation.z = Math.sin(t * 0.16 + 0.5) * 0.02 + (scroll - 0.5) * 0.04;
      slab.current.scale.setScalar(0.9 + progress * 0.1);
    }
    if (sweep.current) {
      sweep.current.position.y = Math.sin(t * 0.42) * 0.56;
      const material = sweep.current.material as THREE.MeshBasicMaterial;
      material.opacity = (0.28 + (0.5 + 0.5 * Math.cos(t * 0.42)) * 0.28) * reveal(intro, 0.16);
    }

    const active = Math.min(CHAPTER_COUNT - 1, Math.max(0, Math.round(scroll * (CHAPTER_COUNT - 1))));
    barRefs.current.forEach((bar, index) => {
      if (!bar) return;
      const progress = reveal(intro, 0.06 + index * 0.045);
      bar.position.y = -1.16 + index * 0.42 - (1 - progress) * 0.32;
      bar.scale.x = THREE.MathUtils.damp(bar.scale.x, index === active ? 2.35 : 1, 6, dt);
      const material = barMatRefs.current[index];
      if (material) {
        material.color.set(index === active ? '#82ddf0' : '#5f6c6d');
        material.opacity = 0.3 + (index === active ? 0.68 : 0) + (index <= active ? 0.08 : 0);
      }
    });
  });

  return (
    <group ref={root}>
      {/* Gallery arch */}
      <mesh position={[-1.36, -0.24, -0.14]}>
        <boxGeometry args={[0.085, 3.02, 0.12]} />
        <meshStandardMaterial {...metalMaterialProps('#4f5c5e', 0.28)} />
      </mesh>
      <mesh position={[1.36, -0.24, -0.14]}>
        <boxGeometry args={[0.085, 3.02, 0.12]} />
        <meshStandardMaterial {...metalMaterialProps('#4f5c5e', 0.28)} />
      </mesh>
      <OrbitRing radius={1.36} tube={0.08} color="#566366" arc={Math.PI} position={[0, 1.26, -0.14]} lite={lite} />
      <OrbitRing radius={1.2} tube={0.014} color="#72d9f2" metal={false} opacity={0.4} arc={Math.PI} position={[0, 1.26, -0.07]} lite={lite} />
      <LightBeam from={[-2.34, -1.75, -0.05]} to={[2.34, -1.75, -0.05]} color="#82ddf0" opacity={0.2} thickness={0.01} />
      <LightBeam from={[-2.34, -1.75, -0.05]} to={[-2.34, -1.45, -0.05]} color={IVORY} opacity={0.24} thickness={0.008} />
      <LightBeam from={[2.34, -1.75, -0.05]} to={[2.34, -1.45, -0.05]} color={IVORY} opacity={0.24} thickness={0.008} />

      {/* Suspended framed monolith */}
      <group ref={slab} position={[0, 0.08, 0.15]}>
        <LightBeam from={[-0.32, 0.83, 0]} to={[-0.32, 2.34, 0]} color={IVORY} opacity={0.24} thickness={0.006} />
        <LightBeam from={[0.32, 0.83, 0]} to={[0.32, 2.34, 0]} color={IVORY} opacity={0.24} thickness={0.006} />
        <RectFrame width={1.16} height={1.66} thickness={0.075} depth={0.085} color="#566366" />
        <RectFrame
          width={1.0}
          height={1.5}
          thickness={0.012}
          depth={0.012}
          position={[0, 0, 0.055]}
          color="#72d9f2"
          metal={false}
          opacity={0.45}
        />
        <GlassSlab size={[1.0, 1.5, 0.036]} color="#82ddf0" opacity={0.4} stripSide="none">
          <RuleLines width={0.52} count={lite ? 2 : 3} position={[-0.14, -0.44, 0.026]} gap={0.1} opacity={0.3} />
          <mesh position={[0.34, 0.58, 0.028]}>
            <boxGeometry args={[0.08, 0.08, 0.016]} />
            <meshBasicMaterial color="#36d8be" toneMapped={false} />
          </mesh>
          <mesh position={[0.15, 0.38, 0.026]}>
            <boxGeometry args={[0.46, 0.014, 0.008]} />
            <meshBasicMaterial color={IVORY} transparent opacity={0.3} toneMapped={false} />
          </mesh>
          <mesh ref={sweep} position={[0, 0, 0.05]}>
            <boxGeometry args={[0.9, 0.05, 0.012]} />
            <meshBasicMaterial color="#36d8be" transparent opacity={0.4} toneMapped={false} depthWrite={false} />
          </mesh>
        </GlassSlab>
        <SignalNode position={[0, 0.92, 0.06]} color="#72d9f2" radius={0.036} />
      </group>

      {/* Six chapter marker bars */}
      {Array.from({ length: CHAPTER_COUNT }, (_, index) => (
        <mesh
          key={index}
          ref={(node) => {
            barRefs.current[index] = node;
          }}
          position={[-1.88, -1.16 + index * 0.42, 0.12]}
        >
          <boxGeometry args={[0.07, 0.25, 0.045]} />
          <meshBasicMaterial
            ref={(node) => {
              barMatRefs.current[index] = node;
            }}
            color={index === 0 ? '#82ddf0' : '#5f6c6d'}
            transparent
            opacity={0.4}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* Exhibition floor halo */}
      <mesh position={[0, -1.72, 0.06]} scale={[1.16, 0.5, 1]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.3, 1.86, 64]} />
        <meshBasicMaterial color="#72d9f2" transparent opacity={0.12} side={THREE.DoubleSide} toneMapped={false} depthWrite={false} />
      </mesh>
      <mesh position={[0, -1.73, 0.06]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.36, 0.44, 48]} />
        <meshBasicMaterial color="#36d8be" transparent opacity={0.26} side={THREE.DoubleSide} toneMapped={false} depthWrite={false} />
      </mesh>

      <EnvGlow color="#72d9f2" position={[0, -1.2, 0.12]} scale={3.3} opacity={0.17} speed={0.55} />
      <EnvGlow color="#82ddf0" position={[0, 0.12, 0.02]} scale={2.5} opacity={0.25} speed={0.68} phase={0.8} />
      <EnvDust color="#82ddf0" count={lite ? 16 : 30} radius={3.2} seed={61} opacity={0.27} />
    </group>
  );
}

/* -------------------------------------------------- team profile / halo */

const PROFILE_RINGS = [
  { radius: 1.0, tube: 0.013, color: '#cf7da3', metal: false, opacity: 0.46, tilt: [0.22, 0.35, 0.06] as const, speed: 0.18, nodes: 2, nodeColor: '#72d9f2', delay: 0.1, lite: true },
  { radius: 1.28, tube: 0.018, color: '#c7b38b', metal: true, opacity: 1, tilt: [-0.24, 0.5, 0.12] as const, speed: -0.13, nodes: 3, nodeColor: '#eafff9', delay: 0.04, lite: true },
  { radius: 1.58, tube: 0.014, color: '#9078c5', metal: false, opacity: 0.48, tilt: [0.42, -0.36, -0.08] as const, speed: 0.1, nodes: 3, nodeColor: '#82ddf0', delay: 0.12, lite: false },
  { radius: 1.86, tube: 0.016, color: '#c7b38b', metal: true, opacity: 1, tilt: [-0.12, -0.22, 0.18] as const, speed: -0.07, nodes: 2, nodeColor: '#36d8be', delay: 0.07, lite: true },
];

export function TeamProfileEnvironmentScene({ quality }: SceneProps) {
  const envRef = useEnvRef();
  const lite = quality === 'lite';
  const root = useRef<THREE.Group>(null);
  const crystal = useRef<THREE.Group>(null);
  const innerCrystal = useRef<THREE.Mesh>(null);
  const tiltRefs = useRef<Array<THREE.Group | null>>([]);
  const spinRefs = useRef<Array<THREE.Group | null>>([]);
  const rings = lite ? PROFILE_RINGS.filter((ring) => ring.lite) : PROFILE_RINGS;
  useRootMotion(root, { rotate: 0.06, tilt: 0.035, scrollYaw: 0.12, scrollDepth: 0.2 });

  useFrame(() => {
    const runtime = envRef.current;
    const { t, intro, scroll, pointerX } = runtime;

    rings.forEach((ring, index) => {
      const tilt = tiltRefs.current[index];
      const spin = spinRefs.current[index];
      if (!tilt || !spin) return;
      const progress = reveal(intro, ring.delay);
      spin.rotation.z = t * ring.speed + scroll * ring.speed * 2.4;
      tilt.rotation.x = ring.tilt[0] + (scroll - 0.5) * 0.24 + pointerX * 0.04;
      tilt.rotation.y = ring.tilt[1] + pointerX * 0.07;
      tilt.rotation.z = ring.tilt[2] + Math.sin(t * 0.16 + index) * 0.028;
      const scale = 0.58 + progress * 0.42 + scroll * 0.045;
      tilt.scale.set(0.88 * scale, 1.16 * scale, scale);
    });

    if (crystal.current) {
      const progress = reveal(intro, 0);
      crystal.current.rotation.y = t * 0.25 + scroll * 1.25;
      crystal.current.rotation.x = Math.sin(t * 0.15) * 0.12 + (scroll - 0.5) * 0.22;
      crystal.current.scale.setScalar(0.7 + progress * 0.3);
      crystal.current.position.y = 0.08 + Math.sin(t * 0.22) * 0.032;
    }
    if (innerCrystal.current) {
      innerCrystal.current.rotation.y = -t * 0.45;
      innerCrystal.current.scale.setScalar(1 + Math.sin(t * 0.82) * 0.055);
    }
    if (root.current) {
      root.current.scale.setScalar(1 + scroll * 0.035);
    }
  });

  return (
    <group ref={root}>
      {rings.map((ring, index) => (
        <group
          key={ring.radius}
          ref={(node) => {
            tiltRefs.current[index] = node;
          }}
          position={[0, 0.08, 0.02]}
          rotation={[...ring.tilt]}
        >
          <group
            ref={(node) => {
              spinRefs.current[index] = node;
            }}
          >
            <OrbitRing
              radius={ring.radius}
              tube={ring.tube}
              color={ring.color}
              metal={ring.metal}
              opacity={ring.opacity}
              lite={lite}
            />
            {Array.from({ length: lite ? Math.min(2, ring.nodes) : ring.nodes }, (_, nodeIndex) => {
              const angle = (nodeIndex / Math.max(1, ring.nodes)) * Math.PI * 2 + index * 0.9;
              return (
                <SignalNode
                  key={nodeIndex}
                  position={[Math.cos(angle) * ring.radius, Math.sin(angle) * ring.radius, 0]}
                  color={ring.nodeColor}
                  radius={nodeIndex === 0 ? 0.045 : 0.032}
                  pulse={nodeIndex === 0}
                  metalColor="#5e6a6b"
                />
              );
            })}
          </group>
        </group>
      ))}

      {/* Rose / champagne portrait crystal */}
      <group ref={crystal} position={[0, 0.08, 0.06]}>
        <mesh scale={[0.68, 1.06, 0.68]}>
          <octahedronGeometry args={[0.58, 0]} />
          <meshPhysicalMaterial
            color="#cf7da3"
            transparent
            opacity={0.56}
            roughness={0.07}
            metalness={0.26}
            clearcoat={1}
            clearcoatRoughness={0.1}
            envMapIntensity={1.9}
            flatShading
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
        <mesh ref={innerCrystal} scale={[0.66, 1.08, 0.66]}>
          <octahedronGeometry args={[0.4, 0]} />
          <meshStandardMaterial color="#d6c6a3" metalness={0.74} roughness={0.2} envMapIntensity={1.75} flatShading />
        </mesh>
        <mesh position={[0, 0, 0.28]}>
          <octahedronGeometry args={[0.075, 0]} />
          <meshBasicMaterial color="#eafff9" toneMapped={false} />
        </mesh>
      </group>

      <LightBeam from={[0, -2.35, -0.1]} to={[0, 2.35, -0.1]} color={IVORY} opacity={0.09} thickness={0.006} />
      <SignalNode position={[-1.62, 1.34, 0.36]} color="#cf7da3" radius={0.03} />
      <SignalNode position={[1.64, -1.26, 0.28]} color="#72d9f2" radius={0.032} />
      <EnvGlow color="#cf7da3" position={[0, 0.08, -0.04]} scale={2.65} opacity={0.3} speed={0.52} />
      <EnvGlow color="#d6c6a3" position={[0, 0.08, 0.28]} scale={1.4} opacity={0.25} speed={0.78} phase={1.1} />
      <EnvDust color="#cf7da3" count={lite ? 14 : 26} radius={3.15} seed={67} opacity={0.26} />
    </group>
  );
}
