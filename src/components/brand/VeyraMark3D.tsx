'use client';

import { useMemo, useRef, type RefObject } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';

/** Mutable scroll progress shared with the DOM layer without re-rendering React. */
export type VeyraProgress = { current: number };

type SceneProps = {
  progress: VeyraProgress;
  active: boolean;
  onReady?: () => void;
};

const EXTRUDE = {
  depth: 0.62,
  steps: 1,
  curveSegments: 3,
  bevelEnabled: true,
  bevelThickness: 0.06,
  bevelSize: 0.05,
  bevelSegments: 3,
} as const;

/**
 * The finished VEYRA Monolith: a machined V ribbon (front blade + recessed
 * backing plate), a suspended ember locator, two calibrated orbital rings and
 * a precision plinth. Every part animates autonomously — no pointer input.
 */
function Monolith({ progress }: { progress: VeyraProgress }) {
  const group = useRef<THREE.Group>(null);
  // Calibration wrappers settle each independent mechanical layer into its
  // final alignment once; the layers themselves keep only slow, deliberate
  // rotation afterwards. No continuous spin of the whole mark.
  const ringACal = useRef<THREE.Group>(null);
  const ringBCal = useRef<THREE.Group>(null);
  const ticksCal = useRef<THREE.Group>(null);
  const ringA = useRef<THREE.Group>(null);
  const ringB = useRef<THREE.Group>(null);
  const ticks = useRef<THREE.Group>(null);
  const core = useRef<THREE.Mesh>(null);
  const intro = useRef(0);

  const shape = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-2.75, 2.5);
    s.lineTo(-1.375, 2.5);
    s.lineTo(0, -1.75);
    s.lineTo(1.375, 2.5);
    s.lineTo(2.75, 2.5);
    s.lineTo(0, -3.25);
    s.closePath();
    return s;
  }, []);

  const tickAngles = useMemo(() => Array.from({ length: 36 }, (_, i) => (i / 36) * Math.PI * 2), []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    intro.current = Math.min(1, intro.current + delta / 1.7);
    const eased = 1 - Math.pow(1 - intro.current, 4);
    const p = progress.current;

    if (group.current) {
      const targetY = Math.sin(t * 0.32) * 0.16 + p * 1.05 - 0.16 * (1 - eased);
      group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, targetY, 2.4, delta);
      group.current.rotation.x = THREE.MathUtils.damp(
        group.current.rotation.x,
        Math.sin(t * 0.24) * 0.05 - p * 0.2,
        2.4,
        delta,
      );
      const scale = (0.74 + 0.26 * eased) * (1 - p * 0.34);
      group.current.scale.setScalar(scale);
      group.current.position.set(0, Math.sin(t * 0.55) * 0.07 - p * 0.25, -p * 3.8);
    }

    if (ringACal.current) ringACal.current.rotation.z = THREE.MathUtils.damp(ringACal.current.rotation.z, 0, 1.9, delta);
    if (ringBCal.current) ringBCal.current.rotation.z = THREE.MathUtils.damp(ringBCal.current.rotation.z, 0, 1.6, delta);
    if (ticksCal.current) ticksCal.current.rotation.z = THREE.MathUtils.damp(ticksCal.current.rotation.z, 0, 1.4, delta);

    if (ringA.current) {
      ringA.current.rotation.z += delta * 0.055;
      ringA.current.position.z = -p * 1.6;
      ringA.current.scale.setScalar(1 + p * 0.12);
    }
    if (ringB.current) {
      ringB.current.rotation.z -= delta * 0.04;
      ringB.current.position.z = p * 1.2;
      ringB.current.scale.setScalar(1 + p * 0.2);
    }
    if (ticks.current) {
      ticks.current.rotation.z -= delta * 0.018;
      ticks.current.position.z = -p * 2.2;
    }
    if (core.current) {
      core.current.rotation.y += delta * 0.32;
      core.current.rotation.x += delta * 0.11;
      core.current.scale.setScalar(0.35 + 0.65 * eased);
      const material = core.current.material as THREE.MeshStandardMaterial;
      material.emissiveIntensity = 0.9 + Math.sin(t * 1.25) * 0.18;
    }
  });

  return (
    <group ref={group}>
      {/* Recessed backing plate — a darker, slightly larger machined layer. */}
      <mesh position={[0, 0, -0.34]} scale={1.055}>
        <extrudeGeometry args={[shape, EXTRUDE]} />
        <meshPhysicalMaterial
          color="#35474E"
          metalness={0.94}
          roughness={0.34}
          envMapIntensity={0.95}
        />
      </mesh>

      {/* Front blade — polished machined metal with a clear-coat finish. */}
      <mesh position={[0, 0, 0.16]}>
        <extrudeGeometry args={[shape, EXTRUDE]} />
        <meshPhysicalMaterial
          color="#E8DCC0"
          metalness={0.82}
          roughness={0.26}
          clearcoat={0.85}
          clearcoatRoughness={0.16}
          envMapIntensity={1.45}
        />
      </mesh>

      {/* Suspended emerald locator inside the aperture. */}
      <mesh ref={core} position={[0, 0.62, 0.62]} rotation={[0.3, 0.4, 0.25]}>
        <octahedronGeometry args={[0.4, 0]} />
        <meshStandardMaterial
          color="#2BB79E"
          emissive="#2BB79E"
          emissiveIntensity={1}
          metalness={0.55}
          roughness={0.26}
        />
      </mesh>

      {/* Two independent orbital structures. Each calibration wrapper rotates
          into alignment once, then the inner ring keeps its slow, deliberate
          travel. */}
      <group ref={ringACal} rotation={[0, 0, -0.62]}>
        <group ref={ringA} rotation={[1.22, 0.08, 0.2]}>
          <mesh>
            <torusGeometry args={[3.85, 0.014, 8, 180]} />
            <meshStandardMaterial color="#A8E8FF" metalness={0.96} roughness={0.28} transparent opacity={0.6} />
          </mesh>
        </group>
      </group>
      <group ref={ringBCal} rotation={[0, 0, 0.48]}>
        <group ref={ringB} rotation={[0.42, 0.62, -0.18]}>
          <mesh>
            <torusGeometry args={[4.5, 0.011, 8, 180]} />
            <meshStandardMaterial color="#CFB98A" metalness={0.96} roughness={0.32} transparent opacity={0.4} />
          </mesh>
        </group>
      </group>

      {/* Calibration ticks around the outer ring. */}
      <group ref={ticksCal} rotation={[0, 0, 0.7]}>
        <group ref={ticks}>
          {tickAngles.map((angle, index) => {
            const major = index % 9 === 0;
            const radius = 4.72;
            return (
              <mesh
                key={index}
                position={[Math.cos(angle) * radius, Math.sin(angle) * radius, 0]}
                rotation={[0, 0, angle]}
              >
                <boxGeometry args={[major ? 0.22 : 0.11, 0.012, 0.012]} />
                <meshBasicMaterial color={major ? '#5FE0C4' : '#A8E8FF'} transparent opacity={major ? 0.78 : 0.34} />
              </mesh>
            );
          })}
        </group>
      </group>

      {/* Architectural installation frame — a recessed portal and floor plate
          that give the object a sense of place without extra motion. */}
      {[-5.25, 5.25].map((x) => (
        <mesh key={`pillar-${x}`} position={[x, 0, -1.4]}>
          <boxGeometry args={[0.02, 10.4, 0.02]} />
          <meshBasicMaterial color="#CFB98A" transparent opacity={0.24} />
        </mesh>
      ))}
      <mesh position={[0, 5.15, -1.4]}>
        <boxGeometry args={[10.52, 0.02, 0.02]} />
        <meshBasicMaterial color="#A8E8FF" transparent opacity={0.2} />
      </mesh>
      <mesh position={[0, -5.17, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[6, 6, 0.06, 64]} />
        <meshStandardMaterial color="#070B0E" metalness={0.7} roughness={0.46} />
      </mesh>

      {/* Low, recessed plinth — a base, never a halo behind the aperture. */}
      <mesh position={[0, -5.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[1.55, 1.7, 0.1, 72]} />
        <meshStandardMaterial color="#10171B" metalness={0.8} roughness={0.4} />
      </mesh>
      <mesh position={[0, -5.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.3, 1.34, 72]} />
        <meshBasicMaterial color="#2BB79E" transparent opacity={0.55} />
      </mesh>
    </group>
  );
}

/** Gentle, art-directed camera choreography: settle in, then pull back on exit. */
function Rig({
  progress,
  onReady,
  keyLight,
}: {
  progress: VeyraProgress;
  onReady?: () => void;
  keyLight: RefObject<THREE.DirectionalLight | null>;
}) {
  const signaled = useRef(false);
  const intro = useRef(0);

  useFrame((state, delta) => {
    intro.current = Math.min(1, intro.current + delta / 1.9);
    const eased = 1 - Math.pow(1 - intro.current, 3);
    const target = 11.6 - 2 * eased + progress.current * 2.6;
    state.camera.position.z = THREE.MathUtils.damp(state.camera.position.z, target, 2.2, delta);
    state.camera.position.y = THREE.MathUtils.damp(state.camera.position.y, 0.15 + progress.current * 0.1, 2.2, delta);
    state.camera.lookAt(0, 0, 0);

    // A single restrained light pass sweeps the metal as the parts settle.
    if (keyLight.current) {
      const sweep = Math.max(0, 1 - Math.abs(intro.current - 0.52) / 0.3);
      keyLight.current.intensity = 3.2 + sweep * 1.7;
    }

    if (!signaled.current) {
      signaled.current = true;
      onReady?.();
    }
  });

  return null;
}

export function VeyraMark3D({ progress, active, onReady }: SceneProps) {
  const keyLight = useRef<THREE.DirectionalLight>(null);

  return (
    <Canvas
      className="vw-canvas"
      camera={{ position: [0, 0.15, 11.6], fov: 38, near: 0.1, far: 60 }}
      dpr={[1, 1.5]}
      frameloop={active ? 'always' : 'never'}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.35;
      }}
    >
      <ambientLight intensity={0.8} />
      <directionalLight ref={keyLight} position={[5, 7, 6]} intensity={3.2} color="#F7EFDC" />
      <directionalLight position={[-4, 2, 8]} intensity={2.6} color="#A8E8FF" />
      <pointLight position={[-6, 1, 4]} intensity={38} distance={24} color="#2BB79E" />
      <pointLight position={[6, -2, 5]} intensity={24} distance={24} color="#7A5CC4" />
      <pointLight position={[2, -4, 5]} intensity={14} distance={18} color="#D99AA6" />

      {/* Self-contained studio reflection rig — no external HDR/network asset. */}
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2.2} position={[0, 5, -6]} scale={[9, 3, 1]} color="#F7EFDC" />
        <Lightformer form="rect" intensity={1.5} position={[-7, 0, 2]} scale={[3, 7, 1]} color="#2BB79E" />
        <Lightformer form="rect" intensity={1.4} position={[7, 0, 2]} scale={[3, 7, 1]} color="#A8E8FF" />
        <Lightformer form="ring" intensity={0.9} position={[0, -5, 3]} scale={6} color="#CFB98A" />
      </Environment>

      <Monolith progress={progress} />
      <Rig progress={progress} onReady={onReady} keyLight={keyLight} />
    </Canvas>
  );
}
