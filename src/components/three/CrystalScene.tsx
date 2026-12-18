'use client';

import { Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float, Lightformer } from '@react-three/drei';
import type { Group, Mesh } from 'three';

type CrystalProps = {
  position: [number, number, number];
  scale: number;
  rotation: [number, number, number];
  color: string;
  speed: number;
  detail?: number;
};

function Crystal({ position, scale, rotation, color, speed, detail = 0 }: CrystalProps) {
  const mesh = useRef<Mesh>(null);

  useFrame((state, delta) => {
    if (!mesh.current) return;
    mesh.current.rotation.y += delta * speed;
    mesh.current.rotation.x += delta * speed * 0.28;
    mesh.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.45 + position[0]) * 0.12;
  });

  return (
    <group position={position} scale={scale}>
      <Float speed={1.1} rotationIntensity={0.12} floatIntensity={0.35}>
        <mesh ref={mesh} rotation={rotation} castShadow>
          <icosahedronGeometry args={[1, detail]} />
          <meshPhysicalMaterial
            color={color}
            metalness={0.16}
            roughness={0.08}
            transmission={0.78}
            thickness={1.4}
            ior={1.7}
            clearcoat={1}
            clearcoatRoughness={0.08}
            attenuationDistance={2.4}
            attenuationColor={color}
            envMapIntensity={1.6}
            transparent
            opacity={0.94}
          />
        </mesh>
        <mesh rotation={rotation} scale={1.006}>
          <icosahedronGeometry args={[1, detail]} />
          <meshBasicMaterial color="#bcd8ff" wireframe transparent opacity={0.09} />
        </mesh>
      </Float>
    </group>
  );
}

function SceneContents() {
  const group = useRef<Group>(null);

  useFrame((state) => {
    if (!group.current) return;
    // Autonomous, art-directed drift only — the scene never follows the cursor.
    const elapsed = state.clock.elapsedTime;
    const targetY = Math.sin(elapsed * 0.11) * 0.12;
    const targetX = Math.cos(elapsed * 0.08) * 0.06;
    group.current.rotation.y += (targetY - group.current.rotation.y) * 0.035;
    group.current.rotation.x += (targetX - group.current.rotation.x) * 0.035;
  });

  return (
    <>
      <ambientLight intensity={0.35} />
      <directionalLight position={[4, 6, 5]} intensity={1.7} color="#dbe8ff" />
      <pointLight position={[-5, -2, 2]} intensity={22} color="#7650f5" distance={12} />
      <pointLight position={[5, 1, -3]} intensity={26} color="#1f7dff" distance={14} />
      <pointLight position={[0, -5, 4]} intensity={12} color="#ffffff" distance={10} />

      <group ref={group}>
        <Crystal position={[1.9, 0.5, 0]} scale={1.35} rotation={[0.4, 0.2, 0.1]} color="#9bbfeb" speed={0.12} />
        <Crystal position={[-2.3, -0.8, 0.6]} scale={0.78} rotation={[0.8, 0.5, 0.2]} color="#a992ff" speed={-0.15} />
        <Crystal position={[0.1, 1.9, -1.6]} scale={0.46} rotation={[0.2, 0.9, 0.3]} color="#cfe4ff" speed={0.2} />
        <Crystal position={[3.2, -1.8, -2]} scale={0.32} rotation={[0.6, 0.3, 0.4]} color="#7fb6ff" speed={-0.22} />
        <Crystal position={[-0.8, -2.2, -1]} scale={0.22} rotation={[0.1, 0.7, 0.2]} color="#ffffff" speed={0.25} />
      </group>

      <Environment resolution={256}>
        <Lightformer form="rect" intensity={3} color="#ffffff" position={[0, 4, 4]} scale={[8, 2, 1]} />
        <Lightformer form="rect" intensity={2.5} color="#4da3ff" position={[-5, 0, 2]} scale={[3, 6, 1]} />
        <Lightformer form="rect" intensity={2} color="#9b7bff" position={[5, -1, 1]} scale={[2, 5, 1]} />
      </Environment>
    </>
  );
}

export default function CrystalScene() {
  return (
    <Canvas
      className="!absolute inset-0"
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 8.2], fov: 42 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      style={{ pointerEvents: 'none' }}
    >
      <Suspense fallback={null}>
        <SceneContents />
      </Suspense>
    </Canvas>
  );
}
