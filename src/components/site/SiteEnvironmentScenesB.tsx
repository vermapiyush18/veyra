'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { EnvDust, EnvGlow, reveal, useEnvRef } from './site-environment-runtime';
import {
  DARK_METAL,
  GlassSlab,
  IVORY,
  LightBeam,
  OrbitRing,
  SignalNode,
  metalMaterialProps,
  useRootMotion,
  type SceneProps,
} from './site-environment-parts';

/* ------------------------------------------------------- team / observatory */

const TEAM_RINGS = [
  { radius: 2.08, tube: 0.022, color: '#c7b38b', metal: true, opacity: 1, tilt: [0.28, 0, 0.18] as const, speed: 0.075, nodes: 3, nodeColor: '#36d8be', delay: 0.04, lite: true },
  { radius: 1.74, tube: 0.018, color: '#cf7da3', metal: false, opacity: 0.58, tilt: [-0.48, 0.22, 0.36] as const, speed: -0.12, nodes: 4, nodeColor: '#f1ece2', delay: 0.09, lite: true },
  { radius: 1.42, tube: 0.015, color: '#9078c5', metal: false, opacity: 0.52, tilt: [0.52, -0.22, 0.56] as const, speed: 0.16, nodes: 3, nodeColor: '#72d9f2', delay: 0.14, lite: true },
  { radius: 1.12, tube: 0.02, color: '#d6c6a3', metal: true, opacity: 1, tilt: [-0.22, 0.12, -0.34] as const, speed: -0.21, nodes: 2, nodeColor: '#d6c6a3', delay: 0.19, lite: false },
  { radius: 1.9, tube: 0.01, color: '#36d8be', metal: false, opacity: 0.42, tilt: [0.94, 0.38, 0.12] as const, speed: 0.1, nodes: 1, nodeColor: '#72d9f2', delay: 0.24, lite: false },
];

export function TeamEnvironmentScene({ quality }: SceneProps) {
  const envRef = useEnvRef();
  const lite = quality === 'lite';
  const root = useRef<THREE.Group>(null);
  const core = useRef<THREE.Group>(null);
  const innerCore = useRef<THREE.Mesh>(null);
  const ringRefs = useRef<Array<THREE.Group | null>>([]);
  const rings = lite ? TEAM_RINGS.filter((ring) => ring.lite) : TEAM_RINGS;
  useRootMotion(root, { rotate: 0.075, tilt: 0.04, scrollYaw: 0.12, scrollDepth: 0.22 });

  useFrame(() => {
    const runtime = envRef.current;
    const { t, intro, scroll, pointerX, pointerY } = runtime;

    ringRefs.current.forEach((ring, index) => {
      if (!ring) return;
      const base = rings[index];
      if (!base) return;
      const progress = reveal(intro, base.delay);
      ring.rotation.z = t * base.speed + scroll * base.speed * 2.6;
      ring.rotation.y = (scroll - 0.5) * 0.3 + pointerX * 0.05 + t * base.speed * 0.22;
      ring.rotation.x = -pointerY * 0.04 + Math.sin(t * 0.14 + index) * 0.04;
      ring.scale.setScalar((0.56 + progress * 0.44) * (1 + scroll * 0.035 + (index % 2 ? -0.015 : 0.015) * scroll));
    });

    if (core.current) {
      const revealScale = reveal(intro, 0.02);
      core.current.rotation.y = t * 0.2 + scroll * 1.4;
      core.current.rotation.x = Math.sin(t * 0.16) * 0.14 + (scroll - 0.5) * 0.3;
      core.current.scale.setScalar(0.72 + revealScale * 0.28);
    }
    if (innerCore.current) {
      innerCore.current.scale.setScalar(1 + Math.sin(t * 0.85) * 0.06);
      innerCore.current.rotation.y = t * 0.6;
    }
  });

  return (
    <group ref={root}>
      {/* Axis guides */}
      <LightBeam from={[0, -2.5, -0.12]} to={[0, 2.5, -0.12]} color={IVORY} opacity={0.1} thickness={0.006} />
      <LightBeam from={[-2.4, 0.06, -0.12]} to={[2.4, 0.06, -0.12]} color={IVORY} opacity={0.09} thickness={0.006} />

      {/* Armillary rings */}
      {rings.map((ring, index) => (
        <group
          key={ring.radius}
          ref={(node) => {
            ringRefs.current[index] = node;
          }}
          position={[0, 0.08, 0]}
        >
          <group rotation={[...ring.tilt]}>
            <OrbitRing
              radius={ring.radius}
              tube={ring.tube}
              color={ring.color}
              metal={ring.metal}
              opacity={ring.opacity}
              lite={lite}
            />
            {Array.from({ length: lite ? Math.min(2, ring.nodes) : ring.nodes }, (_, nodeIndex) => {
              const angle = (nodeIndex / Math.max(1, ring.nodes)) * Math.PI * 2 + index * 0.8;
              return (
                <SignalNode
                  key={nodeIndex}
                  position={[Math.cos(angle) * ring.radius, Math.sin(angle) * ring.radius, 0]}
                  color={ring.nodeColor}
                  radius={nodeIndex === 0 ? 0.05 : 0.035}
                  pulse={nodeIndex === 0}
                  metalColor="#5e6a6b"
                />
              );
            })}
          </group>
        </group>
      ))}

      {/* Faceted rose / champagne core */}
      <group ref={core} position={[0, 0.08, 0.02]}>
        <mesh>
          <icosahedronGeometry args={[0.52, 0]} />
          <meshPhysicalMaterial
            color="#cf7da3"
            transparent
            opacity={0.52}
            roughness={0.08}
            metalness={0.28}
            clearcoat={1}
            clearcoatRoughness={0.1}
            envMapIntensity={1.9}
            flatShading
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
        <mesh ref={innerCore} scale={[0.68, 1.12, 0.68]}>
          <octahedronGeometry args={[0.42, 1]} />
          <meshStandardMaterial
            color="#d6c6a3"
            metalness={0.7}
            roughness={0.2}
            envMapIntensity={1.7}
            flatShading
          />
        </mesh>
        <mesh position={[0, 0, 0.24]}>
          <octahedronGeometry args={[0.095, 0]} />
          <meshBasicMaterial color="#eafff9" toneMapped={false} />
        </mesh>
      </group>
      <EnvGlow color="#cf7da3" position={[0, 0.08, 0]} scale={2.65} opacity={0.34} speed={0.62} />
      <EnvGlow color="#36d8be" position={[0, 0.08, 0.25]} scale={1.2} opacity={0.26} speed={0.9} phase={1.4} />

      <SignalNode position={[-1.62, -1.32, 0.48]} color="#72d9f2" radius={0.03} />
      <SignalNode position={[1.74, 1.02, 0.35]} color="#cf7da3" radius={0.03} />
      <EnvDust color="#cf7da3" count={lite ? 14 : 26} radius={3.15} seed={19} opacity={0.28} />
    </group>
  );
}

/* ------------------------------------------------------ process / sequence */

const PROCESS_MODULES = Array.from({ length: 7 }, (_, index) => ({
  x: -1.92 + index * 0.64,
  y: 0.94 - index * 0.31,
  z: index % 2 === 0 ? 0.2 : -0.14,
}));

export function ProcessEnvironmentScene({ quality }: SceneProps) {
  const envRef = useEnvRef();
  const lite = quality === 'lite';
  const root = useRef<THREE.Group>(null);
  const moduleRefs = useRef<Array<THREE.Group | null>>([]);
  const coreRefs = useRef<Array<THREE.Mesh | null>>([]);
  const faceRefs = useRef<Array<THREE.MeshBasicMaterial | null>>([]);
  const packetRefs = useRef<Array<THREE.Mesh | null>>([]);
  useRootMotion(root, { rotate: 0.06, tilt: 0.03, scrollYaw: 0.1, scrollDepth: 0.16 });

  useFrame(() => {
    const runtime = envRef.current;
    const { t, intro, scroll } = runtime;
    const count = PROCESS_MODULES.length;
    const signal = Math.min(1, Math.max(0, scroll)) * (count - 1);
    const idle = (t * 0.17) % (count - 1);

    moduleRefs.current.forEach((module, index) => {
      if (!module) return;
      const base = PROCESS_MODULES[index];
      if (!base) return;
      const progress = reveal(intro, 0.02 + index * 0.055);
      const active = Math.max(0, 1 - Math.abs(index - signal) * 1.45);
      const passive = Math.max(0, 1 - Math.abs(index - idle) * 1.8) * 0.42;
      module.position.set(
        base.x + Math.sin(t * 0.18 + index * 0.4) * 0.006,
        base.y - (1 - progress) * 0.95 + Math.sin(t * 0.28 + index * 0.7) * 0.024 + active * 0.025,
        base.z + (scroll - 0.5) * 0.1 * (index - 3) * 0.3,
      );
      module.rotation.y = (index - 3) * 0.06 + (runtime.pointerX * 0.05);
      module.rotation.z = (1 - progress) * 0.12 + Math.sin(t * 0.22 + index) * 0.008;
      module.scale.setScalar((0.82 + progress * 0.18) * (1 + active * 0.035));

      const core = coreRefs.current[index];
      if (core) {
        const glow = Math.max(active, passive);
        const pulse = 1 + Math.sin(t * (1.2 + index * 0.06) + index) * 0.07;
        core.scale.setScalar((0.45 + glow * 0.95 + progress * 0.25) * pulse);
        const material = core.material as THREE.MeshBasicMaterial;
        material.opacity = 0.25 + glow * 0.75;
      }
      const face = faceRefs.current[index];
      if (face) {
        face.opacity = 0.2 + active * 0.55 + passive * 0.2;
      }
    });

    const placePacket = (packet: THREE.Mesh | null, position: number, lift: number) => {
      if (!packet) return;
      const lower = Math.min(count - 2, Math.floor(position));
      const fraction = Math.min(1, Math.max(0, position - lower));
      const a = PROCESS_MODULES[lower];
      const b = PROCESS_MODULES[lower + 1];
      if (!a || !b) return;
      packet.position.set(
        THREE.MathUtils.lerp(a.x, b.x, fraction),
        THREE.MathUtils.lerp(a.y, b.y, fraction) + lift,
        THREE.MathUtils.lerp(a.z, b.z, fraction) + 0.28,
      );
      const edge = Math.sin(Math.PI * fraction);
      packet.scale.setScalar((0.45 + edge * 0.45) * reveal(intro, 0.25));
    };
    placePacket(packetRefs.current[0] ?? null, signal, 0.03);
    placePacket(packetRefs.current[1] ?? null, idle, 0.02);
  });

  return (
    <group ref={root}>
      {/* Diagonal connecting pathway */}
      {PROCESS_MODULES.slice(0, -1).map((module, index) => {
        const next = PROCESS_MODULES[index + 1];
        if (!next) return null;
        return (
          <LightBeam
            key={module.x}
            from={[module.x, module.y + 0.03, module.z + 0.06]}
            to={[next.x, next.y + 0.03, next.z + 0.06]}
            color="#20b89a"
            opacity={0.2}
            thickness={0.009}
          />
        );
      })}
      <LightBeam from={[-2.1, 1.18, -0.05]} to={[2.14, -1.02, -0.05]} color="#72d9f2" opacity={0.12} thickness={0.007} />
      <LightBeam from={[-2.1, -1.38, -0.1]} to={[2.16, -1.38, -0.1]} color={IVORY} opacity={0.12} thickness={0.006} />

      {/* Seven sequential engineering modules */}
      {PROCESS_MODULES.map((module, index) => (
        <group
          key={module.x}
          ref={(node) => {
            moduleRefs.current[index] = node;
          }}
          position={[module.x, module.y, module.z]}
          rotation={[0, (index - 3) * 0.06, 0]}
        >
          <GlassSlab
            size={[0.54, 0.42, 0.44]}
            color="#435054"
            opacity={0.94}
            metal
            metalColor="#4b5759"
            stripColor={index % 3 === 1 ? '#72d9f2' : '#20b89a'}
            stripSide="top"
            stripOpacity={0.55}
          >
            <mesh position={[0, 0, 0.228]}>
              <planeGeometry args={[0.38, 0.22]} />
              <meshBasicMaterial
                ref={(node) => {
                  faceRefs.current[index] = node;
                }}
                color={index % 2 === 0 ? '#2dd4bf' : '#72d9f2'}
                transparent
                opacity={0.28}
                toneMapped={false}
                depthWrite={false}
              />
            </mesh>
            <mesh
              ref={(node) => {
                coreRefs.current[index] = node;
              }}
              position={[0, 0, 0.26]}
            >
              <sphereGeometry args={[0.058, 14, 12]} />
              <meshBasicMaterial color="#eafff9" transparent opacity={0.6} toneMapped={false} depthWrite={false} />
            </mesh>
            {!lite && (
              <>
                <mesh position={[-0.29, 0, -0.04]}>
                  <boxGeometry args={[0.035, 0.25, 0.3]} />
                  <meshStandardMaterial {...metalMaterialProps('#394447', 0.32)} />
                </mesh>
                <mesh position={[0.29, 0, -0.04]}>
                  <boxGeometry args={[0.035, 0.25, 0.3]} />
                  <meshStandardMaterial {...metalMaterialProps('#394447', 0.32)} />
                </mesh>
              </>
            )}
          </GlassSlab>
        </group>
      ))}

      {/* Scroll-driven signal and calm idle packet */}
      <mesh
        ref={(node) => {
          packetRefs.current[0] = node;
        }}
        position={[-1.92, 0.97, 0.48]}
      >
        <sphereGeometry args={[0.075, 16, 12]} />
        <meshBasicMaterial color="#b8fff0" toneMapped={false} />
      </mesh>
      <mesh
        ref={(node) => {
          packetRefs.current[1] = node;
        }}
        position={[-0.6, 0.2, 0.36]}
      >
        <sphereGeometry args={[0.045, 12, 10]} />
        <meshBasicMaterial color="#72d9f2" transparent opacity={0.7} toneMapped={false} depthWrite={false} />
      </mesh>

      <EnvGlow color="#20b89a" position={[0.08, 0.02, 0.4]} scale={2.5} opacity={0.2} speed={0.6} />
      <EnvDust color="#20b89a" count={lite ? 16 : 28} radius={3.15} seed={23} opacity={0.26} />
    </group>
  );
}
