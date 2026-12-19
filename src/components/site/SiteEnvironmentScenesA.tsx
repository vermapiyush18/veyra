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
  RectFrame,
  RuleLines,
  SignalNode,
  metalMaterialProps,
  useRootMotion,
  type SceneProps,
} from './site-environment-parts';

/* ------------------------------------------------------- services / architecture */

const SERVICE_PANELS = [
  { x: -1.62, y: 0.1, z: -0.34, w: 0.34, h: 2.55, color: '#72d9f2', tilt: -0.1 },
  { x: -0.86, y: 0.02, z: 0.12, w: 0.42, h: 3.05, color: '#36d8be', tilt: 0.05 },
  { x: -0.04, y: 0.16, z: -0.18, w: 0.44, h: 2.35, color: '#72d9f2', tilt: -0.035 },
  { x: 0.78, y: 0.0, z: 0.2, w: 0.4, h: 3.18, color: '#36d8be', tilt: 0.08 },
  { x: 1.56, y: 0.14, z: -0.3, w: 0.32, h: 2.62, color: '#72d9f2', tilt: 0.12 },
] as const;

export function ServicesEnvironmentScene({ quality }: SceneProps) {
  const envRef = useEnvRef();
  const lite = quality === 'lite';
  const root = useRef<THREE.Group>(null);
  const spine = useRef<THREE.Group>(null);
  const core = useRef<THREE.Mesh>(null);
  const panelRefs = useRef<Array<THREE.Group | null>>([]);
  const packetRefs = useRef<Array<THREE.Mesh | null>>([]);
  const panels = lite ? SERVICE_PANELS.filter((_, index) => index !== 2) : SERVICE_PANELS;
  useRootMotion(root, { rotate: 0.065, tilt: 0.035, scrollYaw: 0.14, scrollDepth: 0.24 });

  useFrame(() => {
    const runtime = envRef.current;
    const { t, intro, scroll, pointerX } = runtime;

    panelRefs.current.forEach((panel, index) => {
      if (!panel) return;
      const base = panels[index];
      if (!base) return;
      const progress = reveal(intro, 0.04 + index * 0.065);
      panel.position.y = base.y - (1 - progress) * 1.1 + Math.sin(t * 0.32 + index * 0.85) * 0.022;
      panel.position.z = base.z + (scroll - 0.5) * 0.22 * (index - 1.5) * 0.35;
      panel.rotation.z = base.tilt + (1 - progress) * 0.09 + Math.sin(t * 0.2 + index) * 0.006;
      panel.rotation.y = (pointerX * 0.05 + (scroll - 0.5) * 0.06) * (index - 2) * 0.4;
      panel.scale.setScalar(0.9 + progress * 0.1);
    });

    if (spine.current) {
      spine.current.rotation.y = Math.sin(t * 0.18) * 0.16 + (scroll - 0.5) * 0.3;
      spine.current.rotation.z = t * 0.03 + scroll * 0.42;
    }
    if (core.current) {
      const breath = 1 + Math.sin(t * 0.9) * 0.08;
      core.current.scale.setScalar(breath * reveal(intro, 0.16));
    }
    packetRefs.current.forEach((packet, index) => {
      if (!packet) return;
      const fraction = (t * 0.14 + index * 0.31 + scroll * 0.22) % 1;
      packet.position.x = -1.82 + fraction * 3.64;
      packet.position.y = [-1.32, -1.45, 1.37][index] ?? -1.35;
      packet.position.z = [0.42, 0.06, -0.12][index] ?? 0.2;
      const fade = Math.sin(Math.PI * fraction);
      packet.scale.setScalar((0.35 + fade * 0.85) * reveal(intro, 0.3));
      const material = packet.material as THREE.MeshBasicMaterial;
      material.opacity = 0.15 + fade * 0.75;
    });
  });

  return (
    <group ref={root}>
      {/* Architectural mullions and lintels */}
      {[-1.86, -0.44, 1.24, 2.0].map((x) => (
        <mesh key={x} position={[x, 0.12, -0.44]}>
          <boxGeometry args={[0.035, 3.02, 0.07]} />
          <meshStandardMaterial {...metalMaterialProps(DARK_METAL, 0.3)} />
        </mesh>
      ))}
      <mesh position={[0.07, 1.63, -0.42]}>
        <boxGeometry args={[3.96, 0.045, 0.075]} />
        <meshStandardMaterial {...metalMaterialProps(DARK_METAL, 0.28)} />
      </mesh>
      <mesh position={[0.07, -1.59, 0.06]}>
        <boxGeometry args={[3.86, 0.035, 0.04]} />
        <meshBasicMaterial color="#72d9f2" transparent opacity={0.22} toneMapped={false} depthWrite={false} />
      </mesh>

      {/* Staggered glass capability panels */}
      {panels.map((panel, index) => (
        <group
          key={panel.x}
          ref={(node) => {
            panelRefs.current[index] = node;
          }}
          position={[panel.x, panel.y, panel.z]}
          rotation={[0, 0, panel.tilt]}
        >
          <GlassSlab
            size={[panel.w, panel.h, 0.05]}
            color={panel.color}
            opacity={0.3}
            stripColor={panel.color}
            stripSide={index % 2 === 0 ? 'left' : 'right'}
            stripOpacity={0.72}
          >
            <mesh position={[0, panel.h / 2 - 0.018, 0]}>
              <boxGeometry args={[panel.w + 0.035, 0.036, 0.075]} />
              <meshStandardMaterial {...metalMaterialProps(DARK_METAL, 0.24)} />
            </mesh>
            <mesh position={[0, -panel.h / 2 + 0.018, 0]}>
              <boxGeometry args={[panel.w + 0.035, 0.036, 0.075]} />
              <meshStandardMaterial {...metalMaterialProps(DARK_METAL, 0.24)} />
            </mesh>
            {[0.56, 0.3, 0.04].slice(0, lite ? 2 : 3).map((offset, ruleIndex) => (
              <mesh key={offset} position={[0, offset - panel.h * 0.05, 0.03]}>
                <boxGeometry args={[panel.w * (ruleIndex === 2 ? 0.46 : 0.62), 0.008, 0.004]} />
                <meshBasicMaterial color={IVORY} transparent opacity={ruleIndex === 0 ? 0.32 : 0.18} toneMapped={false} />
              </mesh>
            ))}
          </GlassSlab>
        </group>
      ))}

      {/* Central aperture spine */}
      <group ref={spine} position={[0.06, 0.12, 0.06]}>
        <OrbitRing radius={0.98} tube={0.026} color="#59676a" rotation={[1.08, 0.18, 0]} lite={lite} />
        <OrbitRing radius={0.74} tube={0.014} color="#36d8be" metal={false} opacity={0.6} rotation={[1.22, -0.28, 0.3]} lite={lite} />
        <OrbitRing radius={0.54} tube={0.018} color="#72d9f2" metal={false} opacity={0.45} rotation={[0.86, 0.36, -0.2]} lite={lite} />
        <mesh position={[0, 0, 0.34]}>
          <cylinderGeometry args={[0.07, 0.07, 0.34, 20]} />
          <meshStandardMaterial {...metalMaterialProps('#758285', 0.22)} />
        </mesh>
        <mesh ref={core} position={[0, 0, 0.54]}>
          <icosahedronGeometry args={[lite ? 0.105 : 0.135, 1]} />
          <meshBasicMaterial color="#b8fff0" toneMapped={false} />
        </mesh>
      </group>
      <EnvGlow color="#36d8be" position={[0.06, 0.12, 0.55]} scale={1.55} opacity={0.4} speed={0.7} />

      {/* Capability pathways and travelling light packets */}
      <LightBeam from={[-1.86, -1.32, 0.42]} to={[1.82, -1.32, 0.42]} color="#36d8be" opacity={0.22} thickness={0.01} />
      <LightBeam from={[-1.86, -1.45, 0.06]} to={[1.82, -1.45, 0.06]} color="#72d9f2" opacity={0.18} thickness={0.009} />
      <LightBeam from={[-1.7, 1.37, -0.12]} to={[1.74, 1.37, -0.12]} color="#d6c6a3" opacity={0.16} thickness={0.008} />
      {[0, 1, 2].map((index) => (
        <mesh
          key={index}
          ref={(node) => {
            packetRefs.current[index] = node;
          }}
          position={[-1.4 + index, -1.32, 0.43]}
        >
          <sphereGeometry args={[0.045, 12, 10]} />
          <meshBasicMaterial color={index === 1 ? '#72d9f2' : '#b8fff0'} transparent opacity={0.8} toneMapped={false} depthWrite={false} />
        </mesh>
      ))}

      <SignalNode position={[1.66, 0.92, 0.02]} color="#72d9f2" radius={0.034} />
      <SignalNode position={[-1.5, -0.72, 0.42]} color="#36d8be" radius={0.032} />
      <EnvDust color="#72d9f2" count={lite ? 16 : 30} radius={3.1} seed={5} opacity={0.28} />
    </group>
  );
}

/* ---------------------------------------------------------- projects / vault */

const VAULT_FRAMES = [
  { x: -1.18, y: 0.2, z: 0.14, w: 1.12, h: 1.52, ry: 0.25, color: '#82ddf0', opacity: 0.36, delay: 0.2 },
  { x: 0.04, y: 0.04, z: -0.16, w: 1.3, h: 1.74, ry: -0.1, color: '#72d9f2', opacity: 0.42, delay: 0.06 },
  { x: 1.28, y: 0.34, z: -0.48, w: 1.02, h: 1.4, ry: -0.32, color: '#4f7fe0', opacity: 0.34, delay: 0.13 },
  { x: 2.16, y: 0.42, z: -0.9, w: 0.92, h: 1.25, ry: -0.44, color: '#82ddf0', opacity: 0.26, delay: 0.0 },
] as const;

export function ProjectsEnvironmentScene({ quality }: SceneProps) {
  const envRef = useEnvRef();
  const lite = quality === 'lite';
  const root = useRef<THREE.Group>(null);
  const frameRefs = useRef<Array<THREE.Group | null>>([]);
  const frames = lite ? VAULT_FRAMES.slice(0, 3) : VAULT_FRAMES;
  useRootMotion(root, { rotate: 0.06, tilt: 0.03, scrollYaw: 0.22, scrollDepth: 0.34 });

  useFrame((_state, delta) => {
    const dt = Math.min(0.05, Math.max(0.001, delta));
    const runtime = envRef.current;
    const { t, intro, scroll, pointerX } = runtime;

    frameRefs.current.forEach((frame, index) => {
      if (!frame) return;
      const base = frames[index];
      if (!base) return;
      const progress = reveal(intro, base.delay);
      frame.position.y =
        base.y + (1 - progress) * 1.08 + Math.sin(t * 0.3 + index * 1.18) * 0.032;
      frame.position.z = base.z + (scroll - 0.5) * 0.3 * (index - 1) * 0.32;
      frame.rotation.y =
        base.ry + Math.sin(t * 0.17 + index * 0.8) * 0.032 + pointerX * 0.055;
      frame.rotation.z = Math.sin(t * 0.21 + index * 0.6) * 0.012 + (1 - progress) * -0.08;
      frame.scale.setScalar(0.88 + progress * 0.12);
      frame.position.x = base.x + (pointerX * 0.04 + (scroll - 0.5) * 0.08) * (index - 1) * 0.25;
    });

    if (root.current) {
      root.current.rotation.z = THREE.MathUtils.damp(
        root.current.rotation.z,
        (scroll - 0.5) * 0.05 + Math.sin(t * 0.12) * 0.006,
        2,
        dt,
      );
    }
  });

  return (
    <group ref={root}>
      {/* Suspension rail and vertical drops */}
      <mesh position={[0.1, 2.28, -0.22]}>
        <boxGeometry args={[4.7, 0.07, 0.11]} />
        <meshStandardMaterial {...metalMaterialProps('#566366', 0.28)} />
      </mesh>
      <mesh position={[0.1, 2.23, -0.2]}>
        <boxGeometry args={[4.6, 0.012, 0.03]} />
        <meshBasicMaterial color="#72d9f2" transparent opacity={0.36} toneMapped={false} depthWrite={false} />
      </mesh>
      {[-1.95, 2.1].map((x) => (
        <mesh key={x} position={[x, 1.15, -0.32]}>
          <cylinderGeometry args={[0.035, 0.05, 2.5, 12]} />
          <meshStandardMaterial {...metalMaterialProps(DARK_METAL, 0.3)} />
        </mesh>
      ))}

      {/* Suspended gallery frames */}
      {frames.map((frame, index) => (
        <group
          key={frame.x}
          ref={(node) => {
            frameRefs.current[index] = node;
          }}
          position={[frame.x, frame.y, frame.z]}
          rotation={[0, frame.ry, 0]}
        >
          <RectFrame width={frame.w} height={frame.h} thickness={0.07} depth={0.085} color="#4c595c" />
          <RectFrame
            width={frame.w - 0.18}
            height={frame.h - 0.18}
            thickness={0.012}
            depth={0.012}
            position={[0, 0, 0.058]}
            color="#82ddf0"
            metal={false}
            opacity={0.42}
          />
          <GlassSlab
            size={[frame.w - 0.16, frame.h - 0.16, 0.028]}
            color={frame.color}
            opacity={frame.opacity}
            stripSide="none"
          >
            <RuleLines
              width={(frame.w - 0.16) * 0.58}
              count={2}
              position={[-(frame.w - 0.16) * 0.12, -(frame.h - 0.16) * 0.33, 0.022]}
              gap={0.09}
              opacity={0.3}
            />
            <mesh position={[0, (frame.h - 0.16) * 0.34, 0.024]}>
              <boxGeometry args={[0.05, 0.05, 0.012]} />
              <meshBasicMaterial color="#72d9f2" toneMapped={false} />
            </mesh>
          </GlassSlab>
          {/* Suspension wires */}
          <LightBeam
            from={[-frame.w * 0.3, frame.h / 2, 0]}
            to={[-frame.w * 0.3, 2.25 - frame.y, 0]}
            color={IVORY}
            opacity={0.22}
            thickness={0.006}
          />
          <LightBeam
            from={[frame.w * 0.3, frame.h / 2, 0]}
            to={[frame.w * 0.3, 2.25 - frame.y, 0]}
            color={IVORY}
            opacity={0.22}
            thickness={0.006}
          />
          <SignalNode
            position={[0, frame.h / 2 + 0.14, 0.04]}
            color={index % 2 === 0 ? '#72d9f2' : '#36d8be'}
            radius={0.032}
            metalColor="#59676a"
          />
        </group>
      ))}

      {/* Gallery floor halo and light pool */}
      <mesh position={[0.1, -1.7, -0.08]} scale={[1.18, 0.52, 1]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.48, 1.92, 64]} />
        <meshBasicMaterial color="#72d9f2" transparent opacity={0.13} side={THREE.DoubleSide} toneMapped={false} depthWrite={false} />
      </mesh>
      <mesh position={[0.1, -1.72, -0.08]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.4, 0.46, 48]} />
        <meshBasicMaterial color="#36d8be" transparent opacity={0.28} side={THREE.DoubleSide} toneMapped={false} depthWrite={false} />
      </mesh>
      <EnvGlow color="#72d9f2" position={[0.1, -1.25, 0]} scale={3.4} opacity={0.16} speed={0.55} />
      <EnvGlow color="#4f7fe0" position={[0.54, 0.12, -0.05]} scale={2.5} opacity={0.28} speed={0.65} phase={1.2} />
      <EnvDust color="#82ddf0" count={lite ? 16 : 30} radius={3.2} seed={11} opacity={0.3} />
    </group>
  );
}
