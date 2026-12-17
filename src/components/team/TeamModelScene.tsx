'use client';

import { Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Center, Environment, Lightformer, OrbitControls, useGLTF } from '@react-three/drei';
import type { Group } from 'three';
import type { TeamModelSettings } from '@/lib/types';

function Model({ src, settings }: { src: string; settings: TeamModelSettings }) {
  const { scene } = useGLTF(src);
  const group = useRef<Group>(null);

  useFrame((_, delta) => {
    if (!group.current || !settings.autoRotate) return;
    group.current.rotation.y += delta * (settings.autoRotateSpeed ?? 0.6);
  });

  return (
    <group ref={group} scale={settings.scale ?? 1}>
      <primitive object={scene} />
    </group>
  );
}

export default function TeamModelScene({ src, settings }: { src: string; settings: TeamModelSettings }) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, settings.cameraDistance ?? 4.2], fov: 42 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
    >
      <ambientLight intensity={0.65} />
      <directionalLight position={[4, 6, 5]} intensity={1.5} color="#f3eadd" />
      <pointLight position={[-5, -2, 3]} intensity={16} color="#d9a192" distance={14} />
      <pointLight position={[5, 1, -3]} intensity={12} color="#ecc4b8" distance={16} />
      <Suspense fallback={null}>
        <Center>
          <Model src={src} settings={settings} />
        </Center>
        <Environment resolution={256}>
          <Lightformer form="rect" intensity={3} color="#f3eadd" position={[0, 4, 4]} scale={[8, 2, 1]} />
          <Lightformer form="rect" intensity={2.4} color="#d9a192" position={[-5, 0, 2]} scale={[3, 6, 1]} />
          <Lightformer form="rect" intensity={2} color="#b9ac9d" position={[5, -1, 1]} scale={[2, 5, 1]} />
        </Environment>
      </Suspense>
      <OrbitControls enablePan={false} minDistance={1.8} maxDistance={10} dampingFactor={0.08} enableDamping />
    </Canvas>
  );
}
