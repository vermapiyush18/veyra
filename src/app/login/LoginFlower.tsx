'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, useGLTF } from '@react-three/drei';
import { useReducedMotion } from 'framer-motion';
import type { Group } from 'three';

const MODEL_URL = '/3d/Lovely%20Alien%20Flower.glb';
// Real bounds (from glTF accessor + node transform): geometric base sits at this Y.
const MODEL_BASE_Y = -0.952336013;
const SCALE = 0.56;

function Flower({ reduceMotion }: { reduceMotion: boolean }) {
  const { scene } = useGLTF(MODEL_URL);
  const sway = useRef<Group>(null);

  useFrame((state) => {
    const g = sway.current;
    if (!g) return;
    if (reduceMotion) {
      g.rotation.set(0, 0, 0);
      g.position.x = 0;
      return;
    }

    const t = state.clock.elapsedTime;
    // Slow wind: calm base + gentle gusts, like a planted flower in a breeze.
    const gust = 0.55 + 0.45 * (Math.sin(t * 0.42) * 0.6 + Math.sin(t * 0.17 + 0.8) * 0.4);

    // Pivot at the stem base so the root stays planted while the bloom sways.
    g.rotation.z = (Math.sin(t * 0.85) * 0.034 + Math.sin(t * 1.45 + 0.5) * 0.013) * gust;
    g.rotation.x = (Math.sin(t * 0.68 + 0.4) * 0.01 + Math.sin(t * 1.15) * 0.004) * gust;
    g.rotation.y = Math.sin(t * 0.26) * 0.02;
    // Tiny lateral drift so the wind reads, without sliding the planted base.
    g.position.x = (Math.sin(t * 0.72) * 0.012 + Math.sin(t * 1.1 + 0.3) * 0.005) * gust;
  });

  return (
    <group ref={sway} position={[0, MODEL_BASE_Y, 0]}>
      {/* Counter-offset keeps the authored transform intact while pivoting at the base. */}
      <primitive object={scene} position={[0, -MODEL_BASE_Y, 0]} />
    </group>
  );
}

export default function LoginFlower() {
  const reduceMotion = useReducedMotion() ?? false;
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    // Avoid low-end/touch devices where WebGL can be costly.
    const media = window.matchMedia('(min-width: 640px)');
    const coarse = window.matchMedia('(pointer: coarse)');
    const update = () => setEnabled(media.matches && !coarse.matches);
    update();
    media.addEventListener('change', update);
    coarse.addEventListener('change', update);
    return () => {
      media.removeEventListener('change', update);
      coarse.removeEventListener('change', update);
    };
  }, []);

  useEffect(() => {
    if (enabled) useGLTF.preload(MODEL_URL);
  }, [enabled]);

  if (!enabled) return null;

  // Camera: pos [0.08, 0.62, 3.3], fov 30 => bottom of view at z=0 is 0.62 - tan(15deg)*3.3 = -0.264.
  // Place the visible base on that bottom plane (small nudge for mesh/transparent padding).
  const camY = 0.62;
  const camZ = 3.3;
  const fov = 30;
  const bottom = camY - Math.tan((fov / 2) * (Math.PI / 180)) * camZ;
  // Flush the visible flower base to the screen bottom (accounts for transparent padding below the mesh).
  const groupY = bottom - MODEL_BASE_Y * SCALE - 0.58;

  return (
    <div
      className="pointer-events-none absolute inset-x-0 -bottom-10 z-[3] h-[260px] sm:-bottom-14 sm:h-[360px] lg:inset-x-auto lg:-bottom-16 lg:right-[calc(49%+2px)] lg:h-[min(70vh,640px)] lg:w-[min(28vw,420px)]"
      aria-hidden="true"
    >
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0.08, camY, camZ], fov, near: 0.01, far: 30 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        {/* Bright, neutral lighting so the model's own textures read clearly. */}
        <ambientLight intensity={1.1} color="#FFF9F5" />
        <hemisphereLight args={['#F3EFF8', '#6A5A6A', 0.7]} />
        <directionalLight position={[2.2, 5, 3.5]} intensity={2.8} color="#FFF8F0" />
        <directionalLight position={[-2.5, 2.5, 2.5]} intensity={1.3} color="#E2D8EC" />
        <directionalLight position={[0.5, 1.2, -3]} intensity={0.7} color="#D2E2DE" />
        <directionalLight position={[0, -1, 2]} intensity={0.35} color="#F0E8F2" />
        <Suspense fallback={null}>
          {/* Placed just left of the desktop center partition, with base on the floor. */}
          <group position={[0.02, groupY, 0]} scale={SCALE}>
            <Flower reduceMotion={reduceMotion} />
            <ContactShadows
              position={[0, MODEL_BASE_Y - 0.006, 0]}
              opacity={0.16}
              scale={1.6}
              blur={2.8}
              far={0.7}
              color="#120F14"
            />
          </group>
          <Environment resolution={256}>
            <Lightformer form="rect" intensity={1.4} color="#F6F0EB" position={[0, 3.5, 3]} scale={[6, 2, 1]} />
            <Lightformer form="rect" intensity={0.9} color="#D4A8B8" position={[-4, 1.2, 2]} scale={[2, 5, 1]} />
            <Lightformer form="rect" intensity={0.8} color="#92B6B0" position={[4, 0.2, 1]} scale={[2, 4, 1]} />
          </Environment>
        </Suspense>
      </Canvas>
    </div>
  );
}
