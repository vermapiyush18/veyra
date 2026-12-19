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

/* --------------------------------------------------- data requests / relay */

const DATA_RAILS = [
  { y: -0.78, z: 0.44, color: '#9b8bdf', cube: '#9b8bdf' },
  { y: 0.0, z: 0.44, color: '#cf7da3', cube: '#cf7da3' },
  { y: 0.78, z: 0.44, color: '#36d8be', cube: '#72d9f2' },
] as const;

export function DataRequestsEnvironmentScene({ quality }: SceneProps) {
  const envRef = useEnvRef();
  const lite = quality === 'lite';
  const root = useRef<THREE.Group>(null);
  const gate = useRef<THREE.Group>(null);
  const ringOuter = useRef<THREE.Group>(null);
  const ringMid = useRef<THREE.Group>(null);
  const ringInner = useRef<THREE.Group>(null);
  const scanner = useRef<THREE.Mesh>(null);
  const cubeRefs = useRef<Array<THREE.Group | null>>([]);
  useRootMotion(root, { rotate: 0.06, tilt: 0.035, scrollYaw: 0.12, scrollDepth: 0.22 });

  useFrame((_state, delta) => {
    const dt = Math.min(0.05, Math.max(0.001, delta));
    const runtime = envRef.current;
    const { t, intro, scroll, pointerX } = runtime;

    if (gate.current) {
      const progress = reveal(intro, 0.03);
      gate.current.rotation.x = (1 - progress) * 0.58 + Math.sin(t * 0.15) * 0.03;
      gate.current.rotation.y = -0.3 + pointerX * 0.05 + (scroll - 0.5) * 0.14;
      gate.current.rotation.z = (scroll - 0.5) * 0.24;
      gate.current.scale.setScalar(0.76 + progress * 0.24);
      gate.current.position.y = 0.04 + Math.sin(t * 0.19) * 0.028;
    }
    if (ringOuter.current) ringOuter.current.rotation.z = t * 0.045 + scroll * 0.66;
    if (ringMid.current) ringMid.current.rotation.z = -t * 0.075 - scroll * 0.46;
    if (ringInner.current) ringInner.current.rotation.z = t * 0.06 + scroll * 0.82;
    if (scanner.current) {
      scanner.current.position.y = Math.sin(t * 0.42 + scroll * 1.2) * 0.9;
      const material = scanner.current.material as THREE.MeshBasicMaterial;
      material.opacity = 0.4 + Math.abs(Math.sin(t * 0.42)) * 0.32;
    }
    cubeRefs.current.forEach((cube, index) => {
      if (!cube) return;
      const rail = DATA_RAILS[index];
      if (!rail) return;
      const fraction = (t * 0.14 + index * 0.33 + scroll * 0.1) % 1;
      cube.position.set(-2.22 + fraction * 4.34, rail.y, rail.z);
      cube.rotation.x = t * 0.45 + index;
      cube.rotation.y = t * 0.38;
      const fade = Math.sin(Math.PI * fraction);
      cube.scale.setScalar((0.55 + fade * 0.6) * reveal(intro, 0.18 + index * 0.05));
    });
    THREE.MathUtils.damp(root.current?.rotation.z ?? 0, 0, 1, dt);
  });

  return (
    <group ref={root}>
      {/* Relay rails */}
      {DATA_RAILS.map((rail) => (
        <group key={rail.y}>
          <LightBeam from={[-2.38, rail.y, rail.z]} to={[2.14, rail.y, rail.z]} color={rail.color} opacity={0.25} thickness={0.01} />
          <LightBeam from={[-2.38, rail.y + 0.05, rail.z]} to={[-2.38, rail.y - 0.05, rail.z]} color={rail.color} opacity={0.4} thickness={0.012} />
          <SignalNode position={[2.14, rail.y, rail.z]} color={rail.color} radius={0.03} pulse={false} />
        </group>
      ))}

      {/* Angled relay gate */}
      <group ref={gate} position={[0.38, 0.04, -0.14]} rotation={[0, -0.3, 0]}>
        <mesh position={[0, 0, -0.05]}>
          <circleGeometry args={[1.14, 48]} />
          <meshPhysicalMaterial
            color="#5d4aa0"
            transparent
            opacity={0.29}
            roughness={0.07}
            metalness={0.22}
            clearcoat={1}
            clearcoatRoughness={0.1}
            envMapIntensity={1.9}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
        <LightBeam from={[-1.36, 0, 0]} to={[1.36, 0, 0]} color={IVORY} opacity={0.16} thickness={0.007} />
        <LightBeam from={[0, -1.36, 0]} to={[0, 1.36, 0]} color={IVORY} opacity={0.16} thickness={0.007} />

        <group ref={ringOuter}>
          <OrbitRing radius={1.74} tube={0.055} color="#566366" lite={lite} />
          {Array.from({ length: lite ? 4 : 6 }, (_, index) => {
            const angle = (index / (lite ? 4 : 6)) * Math.PI * 2;
            return (
              <mesh
                key={index}
                position={[Math.cos(angle) * 1.74, Math.sin(angle) * 1.74, 0.005]}
                rotation={[0, 0, angle + Math.PI / 2]}
              >
                <boxGeometry args={[0.2, 0.055, 0.1]} />
                <meshStandardMaterial {...metalMaterialProps('#748184', 0.24)} />
              </mesh>
            );
          })}
        </group>
        <group ref={ringMid}>
          <OrbitRing radius={1.42} tube={0.022} color="#cf7da3" metal={false} opacity={0.58} arc={Math.PI * 1.62} rotation={[0, 0, 0.4]} lite={lite} />
          <OrbitRing radius={1.42} tube={0.018} color="#9b8bdf" metal={false} opacity={0.34} arc={Math.PI * 1.1} rotation={[0, 0, 2.6]} lite={lite} />
        </group>
        <group ref={ringInner}>
          <OrbitRing radius={1.17} tube={0.028} color="#6e7b7e" lite={lite} />
          <OrbitRing radius={0.97} tube={0.016} color="#36d8be" metal={false} opacity={0.68} lite={lite} />
          <mesh position={[0.97, 0, 0]}>
            <sphereGeometry args={[0.055, 12, 10]} />
            <meshBasicMaterial color="#c8fff3" toneMapped={false} />
          </mesh>
        </group>
        <mesh ref={scanner} position={[0, 0, 0.03]}>
          <boxGeometry args={[1.92, 0.014, 0.014]} />
          <meshBasicMaterial color="#36d8be" transparent opacity={0.6} toneMapped={false} depthWrite={false} />
        </mesh>
      </group>

      {/* Travelling data cubes */}
      {DATA_RAILS.map((rail, index) => (
        <group
          key={rail.y}
          ref={(node) => {
            cubeRefs.current[index] = node;
          }}
          position={[-1.8 + index * 1.4, rail.y, rail.z]}
        >
          <GlassSlab
            size={[0.14, 0.14, 0.14]}
            color={rail.cube}
            opacity={0.5}
            stripSide="none"
          />
          <mesh>
            <boxGeometry args={[0.056, 0.056, 0.056]} />
            <meshBasicMaterial color="#eafff9" toneMapped={false} />
          </mesh>
        </group>
      ))}

      <EnvGlow color="#9078c5" position={[0.38, 0.04, -0.16]} scale={2.9} opacity={0.26} speed={0.52} />
      <EnvGlow color="#36d8be" position={[0.38, 0.04, 0.16]} scale={1.45} opacity={0.3} speed={0.78} phase={1.2} />
      <EnvDust color="#9b8bdf" count={lite ? 18 : 30} radius={3.2} seed={53} opacity={0.27} />
    </group>
  );
}

/* ---------------------------------------------- service detail / blueprint */

const BLUEPRINT_RINGS = [
  { radius: 1.04, color: '#36d8be', thick: 0.018, rotation: 0.2 },
  { radius: 0.97, color: '#72d9f2', thick: 0.016, rotation: 0.62 },
  { radius: 0.9, color: '#36d8be', thick: 0.018, rotation: 1.04 },
  { radius: 0.82, color: '#82ddf0', thick: 0.014, rotation: 1.46 },
  { radius: 0.74, color: '#36d8be', thick: 0.016, rotation: 1.88 },
];

export function ServiceDetailEnvironmentScene({ quality }: SceneProps) {
  const envRef = useEnvRef();
  const lite = quality === 'lite';
  const root = useRef<THREE.Group>(null);
  const stack = useRef<THREE.Group>(null);
  const compass = useRef<THREE.Group>(null);
  const orbit = useRef<THREE.Group>(null);
  const pulse = useRef<THREE.Mesh>(null);
  const layerRefs = useRef<Array<THREE.Group | null>>([]);
  const layers = lite ? BLUEPRINT_RINGS.slice(0, 4) : BLUEPRINT_RINGS;
  useRootMotion(root, { rotate: 0.07, tilt: 0.035, scrollYaw: 0.12, scrollDepth: 0.24 });

  useFrame((_state, delta) => {
    const dt = Math.min(0.05, Math.max(0.001, delta));
    const runtime = envRef.current;
    const { t, intro, scroll, pointerX } = runtime;

    if (stack.current) {
      stack.current.rotation.y = t * 0.14 + scroll * 1.05;
      stack.current.rotation.x = Math.sin(t * 0.12) * 0.055 + pointerX * 0.04 + (scroll - 0.5) * 0.16;
    }
    const progress = reveal(intro, 0.04);
    const spacing = THREE.MathUtils.lerp(0.12, 0.44, progress) + scroll * 0.17;
    const mid = (layers.length - 1) / 2;
    layerRefs.current.forEach((layer, index) => {
      if (!layer) return;
      const stagger = reveal(intro, 0.03 + index * 0.045);
      layer.position.y = (index - mid) * spacing + (1 - stagger) * -0.22 + Math.sin(t * 0.32 + index * 0.7) * 0.012;
      layer.rotation.y = (index % 2 === 0 ? 1 : -1) * t * 0.09 + index * 0.35;
      layer.scale.setScalar(0.84 + stagger * 0.16);
    });
    if (compass.current) {
      compass.current.rotation.z = t * 0.032 + scroll * 0.38;
      compass.current.rotation.y = (scroll - 0.5) * 0.22;
    }
    if (orbit.current) {
      orbit.current.rotation.y = t * 0.17 + scroll * 0.9;
      orbit.current.rotation.z = Math.sin(t * 0.15) * 0.08;
    }
    if (pulse.current) {
      pulse.current.position.y = Math.sin(t * 0.58) * 1.05;
      pulse.current.scale.setScalar((0.85 + Math.sin(t * 1.1) * 0.14) * reveal(intro, 0.15));
      pulse.current.rotation.y = t * 0.8;
    }
    THREE.MathUtils.damp(root.current?.rotation.z ?? 0, 0, 1, dt);
  });

  return (
    <group ref={root}>
      {/* Compass ticks and arcs */}
      <group ref={compass} position={[0, 0.04, -0.12]}>
        <OrbitRing radius={1.86} tube={0.01} color="#82ddf0" metal={false} opacity={0.34} arc={Math.PI * 1.38} rotation={[0, 0, 0.45]} lite={lite} />
        <OrbitRing radius={2.08} tube={0.012} color="#72d9f2" metal={false} opacity={0.22} arc={Math.PI * 0.86} rotation={[0, 0, 2.2]} lite={lite} />
        <OrbitRing radius={1.2} tube={0.015} color="#5c696b" arc={Math.PI * 1.2} rotation={[0.2, 0.25, 0.3]} lite={lite} />
        {Array.from({ length: lite ? 8 : 16 }, (_, index) => {
          const angle = (index / (lite ? 8 : 16)) * Math.PI * 2;
          const long = index % 4 === 0;
          return (
            <mesh
              key={index}
              position={[Math.cos(angle) * 1.86, Math.sin(angle) * 1.86, 0]}
              rotation={[0, 0, angle + Math.PI / 2]}
            >
              <boxGeometry args={[long ? 0.16 : 0.08, 0.018, 0.018]} />
              <meshBasicMaterial color={long ? '#72d9f2' : IVORY} transparent opacity={long ? 0.6 : 0.3} toneMapped={false} />
            </mesh>
          );
        })}
      </group>

      {/* Vertical blueprint axis */}
      <mesh position={[0, 0.04, 0.08]}>
        <cylinderGeometry args={[0.012, 0.012, 3.1, 10]} />
        <meshBasicMaterial color="#f1ece2" transparent opacity={0.22} toneMapped={false} depthWrite={false} />
      </mesh>
      <mesh position={[0, 0.04, 0.08]}>
        <cylinderGeometry args={[0.048, 0.048, 2.6, 14]} />
        <meshBasicMaterial color="#36d8be" transparent opacity={0.22} toneMapped={false} depthWrite={false} />
      </mesh>

      {/* Exploded hexagonal specimen stack */}
      <group ref={stack} position={[0, 0.04, 0.08]}>
        {layers.map((ring, index) => (
          <group
            key={ring.radius}
            ref={(node) => {
              layerRefs.current[index] = node;
            }}
          >
            <mesh>
              <cylinderGeometry args={[ring.radius * 0.92, ring.radius * 0.92, 0.085, 6]} />
              {index % 2 === 0 ? (
                <meshPhysicalMaterial
                  color="#36d8be"
                  transparent
                  opacity={0.34}
                  roughness={0.08}
                  metalness={0.2}
                  clearcoat={1}
                  clearcoatRoughness={0.12}
                  envMapIntensity={1.9}
                  flatShading
                  side={THREE.DoubleSide}
                  depthWrite={false}
                />
              ) : (
                <meshStandardMaterial
                  color="#5a676a"
                  metalness={0.86}
                  roughness={0.26}
                  envMapIntensity={1.5}
                  flatShading
                />
              )}
            </mesh>
            <OrbitRing
              radius={ring.radius + 0.025}
              tube={ring.thick}
              color={ring.color}
              metal={false}
              opacity={0.62}
              rotation={[Math.PI / 2, 0, ring.rotation]}
              lite={lite}
            />
          </group>
        ))}
        <mesh ref={pulse} position={[0, 0.3, 0]}>
          <octahedronGeometry args={[0.095, 0]} />
          <meshBasicMaterial color="#eafff9" toneMapped={false} />
        </mesh>
      </group>

      {/* Orbiting specimen components */}
      <group ref={orbit} position={[0, 0.04, 0.08]} rotation={[1.05, 0.17, 0.3]}>
        <OrbitRing radius={1.52} tube={0.009} color="#20b89a" metal={false} opacity={0.3} rotation={[Math.PI / 2, 0, 0]} lite={lite} />
        {[
          { angle: 0.3, color: '#72d9f2', metal: true },
          { angle: 2.3, color: '#f0e2c2', metal: false },
          { angle: 4.4, color: '#36d8be', metal: true },
        ]
          .slice(0, lite ? 2 : 3)
          .map((component, index) => (
            <group
              key={component.angle}
              position={[Math.cos(component.angle) * 1.52, 0, Math.sin(component.angle) * 1.52]}
            >
              <mesh rotation={[0.5 * index, 0.7 * index, 0.3]}>
                <octahedronGeometry args={[index === 1 ? 0.075 : 0.09, 0]} />
                {component.metal ? (
                  <meshStandardMaterial color="#738184" metalness={0.86} roughness={0.24} envMapIntensity={1.6} flatShading />
                ) : (
                  <meshPhysicalMaterial
                    color={component.color}
                    transparent
                    opacity={0.56}
                    roughness={0.08}
                    metalness={0.16}
                    clearcoat={1}
                    envMapIntensity={1.9}
                    flatShading
                    depthWrite={false}
                  />
                )}
              </mesh>
              <mesh>
                <sphereGeometry args={[0.028, 10, 8]} />
                <meshBasicMaterial color={component.color} toneMapped={false} />
              </mesh>
            </group>
          ))}
      </group>

      <SignalNode position={[-1.7, 1.42, 0.3]} color="#36d8be" radius={0.032} />
      <SignalNode position={[1.82, -1.1, 0.26]} color="#72d9f2" radius={0.03} />
      <EnvGlow color="#36d8be" position={[0, 0.04, 0.02]} scale={2.65} opacity={0.26} speed={0.54} />
      <EnvGlow color="#72d9f2" position={[0, 0.04, 0.16]} scale={1.5} opacity={0.27} speed={0.8} phase={1.1} />
      <EnvDust color="#72d9f2" count={lite ? 16 : 28} radius={3.15} seed={59} opacity={0.26} />
    </group>
  );
}

export { DARK_METAL };
