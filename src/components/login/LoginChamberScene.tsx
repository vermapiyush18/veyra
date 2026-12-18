'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  Environment,
  Lightformer,
  MeshReflectorMaterial,
  RoundedBox,
} from '@react-three/drei';
import * as THREE from 'three';
import {
  createChamberBrushedTexture,
  createChamberGlowTexture,
  createChamberShaftTexture,
} from './chamberTextures';

type LoginChamberSceneProps = {
  onReady: () => void;
};

const clamp01 = (value: number) => Math.max(0, Math.min(1, value));

function smoothstep(edge0: number, edge1: number, value: number): number {
  const x = clamp01((value - edge0) / (edge1 - edge0));
  return x * x * (3 - 2 * x);
}

function easeOutCubic(value: number): number {
  const x = clamp01(value);
  return 1 - Math.pow(1 - x, 3);
}

const BLADES = [
  { angle: Math.PI * 0.25, radius: 0.98, height: 3.5, targetY: 0.02, tilt: 0.075, width: 0.17 },
  { angle: Math.PI * 0.75, radius: 1.05, height: 3.12, targetY: 0.2, tilt: -0.055, width: 0.145 },
  { angle: Math.PI * 1.25, radius: 0.92, height: 3.72, targetY: -0.04, tilt: 0.05, width: 0.18 },
  { angle: Math.PI * 1.75, radius: 1.08, height: 3.28, targetY: 0.16, tilt: -0.085, width: 0.15 },
] as const;

const ORBITS = [
  { radius: 1.62, tiltX: 0.42, tiltZ: -0.24, speed: 0.11, wobble: 0.13 },
  { radius: 1.94, tiltX: -0.58, tiltZ: 0.36, speed: -0.085, wobble: 0.1 },
  { radius: 2.24, tiltX: 1.16, tiltZ: -0.14, speed: 0.065, wobble: 0.08 },
] as const;

function ReadySignal({ onReady }: LoginChamberSceneProps) {
  const signaled = useRef(false);
  useFrame(() => {
    if (signaled.current) return;
    signaled.current = true;
    onReady();
  });
  return null;
}

function ChamberArchitecture({ glowMaterialRef }: { glowMaterialRef: React.RefObject<THREE.MeshBasicMaterial | null> }) {
  return (
    <group>
      {/* Distant architectural wall */}
      <mesh position={[0, 1.2, -4.8]}>
        <boxGeometry args={[13, 8.6, 0.18]} />
        <meshStandardMaterial color="#080d0e" metalness={0.42} roughness={0.74} />
      </mesh>

      {/* Vertical stone / metal fins */}
      {Array.from({ length: 13 }, (_, index) => {
        const x = -5.4 + index * 0.9;
        const height = 4.6 + (index % 4) * 0.55;
        return (
          <group key={x} position={[x, 0.6, -4.55]}>
            <mesh>
              <boxGeometry args={[0.16, height, 0.2]} />
              <meshStandardMaterial color="#11191a" metalness={0.58} roughness={0.52} />
            </mesh>
            <mesh position={[0.09, 0, 0.105]}>
              <boxGeometry args={[0.008, height * 0.82, 0.008]} />
              <meshBasicMaterial
                ref={index === 6 ? glowMaterialRef : undefined}
                color="#d6c6a3"
                transparent
                opacity={index === 6 ? 0.1 : 0.16}
                toneMapped={false}
              />
            </mesh>
          </group>
        );
      })}

      {/* Side columns */}
      {[-4.55, 4.55].map((x) => (
        <group key={x} position={[x, 0.35, -2.4]}>
          <mesh>
            <boxGeometry args={[0.34, 7.2, 0.36]} />
            <meshStandardMaterial color="#0b1213" metalness={0.5} roughness={0.46} />
          </mesh>
          <mesh position={[x > 0 ? -0.18 : 0.18, 0, 0.19]}>
            <boxGeometry args={[0.012, 6.4, 0.012]} />
            <meshBasicMaterial color="#82ddf0" transparent opacity={0.13} toneMapped={false} />
          </mesh>
        </group>
      ))}

      {/* Overhead beam and its light slot */}
      <mesh position={[0, 3.72, -1.5]}>
        <boxGeometry args={[8.4, 0.13, 0.34]} />
        <meshStandardMaterial color="#0a1112" metalness={0.66} roughness={0.38} />
      </mesh>
      <mesh position={[0, 3.645, -1.5]}>
        <boxGeometry args={[6.8, 0.008, 0.04]} />
        <meshBasicMaterial color="#f1e6d1" transparent opacity={0.2} toneMapped={false} />
      </mesh>

      {/* Aperture rings behind the sculpture */}
      <group position={[0, 0.22, -3.3]}>
        <mesh>
          <torusGeometry args={[3.42, 0.012, 8, 180]} />
          <meshBasicMaterial color="#d6c6a3" transparent opacity={0.2} toneMapped={false} />
        </mesh>
        <mesh>
          <torusGeometry args={[3.82, 0.007, 6, 180]} />
          <meshBasicMaterial color="#82ddf0" transparent opacity={0.1} toneMapped={false} />
        </mesh>
        <mesh>
          <torusGeometry args={[2.92, 0.006, 6, 180]} />
          <meshBasicMaterial color="#20b89a" transparent opacity={0.14} toneMapped={false} />
        </mesh>
      </group>

      {/* Side smoked-glass panels */}
      {[-2.85, 2.85].map((x) => (
        <mesh key={x} position={[x, 0.2, -2.05]} rotation={[0, x > 0 ? -0.22 : 0.22, 0]}>
          <planeGeometry args={[1.4, 4.2]} />
          <meshPhysicalMaterial
            color="#0b1717"
            metalness={0.22}
            roughness={0.08}
            transparent
            opacity={0.3}
            side={THREE.DoubleSide}
            envMapIntensity={1.2}
          />
        </mesh>
      ))}
    </group>
  );
}

function LightShafts({ materialRefs }: { materialRefs: React.MutableRefObject<Array<THREE.MeshBasicMaterial | null>> }) {
  const shaftTexture = useMemo(() => createChamberShaftTexture(), []);
  useEffect(() => () => shaftTexture.dispose(), [shaftTexture]);

  return (
    <group>
      {[
        { x: -1.45, z: -2.6, scale: [2.5, 8.2, 1] as const, color: '#efe0c0', opacity: 0.08 },
        { x: 1.1, z: -2.85, scale: [1.55, 7.4, 1] as const, color: '#62e0c6', opacity: 0.055 },
        { x: 2.2, z: -2.3, scale: [1.1, 6.4, 1] as const, color: '#82ddf0', opacity: 0.04 },
      ].map((shaft, index) => (
        <mesh key={shaft.x} position={[shaft.x, 2.65, shaft.z]}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial
            ref={(node) => {
              materialRefs.current[index] = node;
            }}
            map={shaftTexture}
            color={shaft.color}
            transparent
            opacity={shaft.opacity}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            toneMapped={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  );
}

export function LoginChamberScene({ onReady }: LoginChamberSceneProps) {
  const brushed = useMemo(() => createChamberBrushedTexture(), []);
  const glow = useMemo(() => createChamberGlowTexture(), []);
  const sculptureRef = useRef<THREE.Group>(null);
  const bladeRefs = useRef<Array<THREE.Group | null>>([]);
  const orbitRefs = useRef<Array<THREE.Group | null>>([]);
  const orbitMaterials = useRef<Array<THREE.MeshStandardMaterial | null>>([]);
  const travelRefs = useRef<Array<THREE.Group | null>>([]);
  const coreRef = useRef<THREE.Mesh>(null);
  const coreMaterialRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const cageRef = useRef<THREE.Mesh>(null);
  const cageMaterialRef = useRef<THREE.MeshBasicMaterial>(null);
  const haloRef = useRef<THREE.Sprite>(null);
  const haloMaterialRef = useRef<THREE.SpriteMaterial>(null);
  const coreLightRef = useRef<THREE.PointLight>(null);
  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const rimLightRef = useRef<THREE.DirectionalLight>(null);
  const violetLightRef = useRef<THREE.DirectionalLight>(null);
  const roseLightRef = useRef<THREE.DirectionalLight>(null);
  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const wallGlowRef = useRef<THREE.MeshBasicMaterial>(null);
  const floorGlowRef = useRef<THREE.MeshBasicMaterial>(null);
  const shaftMaterials = useRef<Array<THREE.MeshBasicMaterial | null>>([]);

  useEffect(() => {
    return () => {
      brushed.dispose();
      glow.dispose();
    };
  }, [brushed, glow]);

  useFrame((state) => {
    if (typeof document !== 'undefined' && document.hidden) return;

    const t = state.clock.elapsedTime;
    const awake = smoothstep(0, 2.6, t);
    const coreOn = smoothstep(1.5, 3.05, t);
    const reveal = smoothstep(2.0, 4.75, t);
    const idle = smoothstep(5.1, 7.4, t);

    // A very slow camera drift keeps the chamber alive without stealing focus.
    state.camera.position.x = 0.26 + Math.sin(t * 0.09) * 0.065 * idle;
    state.camera.position.y = 0.38 + Math.sin(t * 0.14 + 0.6) * 0.032 * idle;
    state.camera.lookAt(0.16, 0.12, 0);

    if (sculptureRef.current) {
      sculptureRef.current.position.y = Math.sin(t * 0.36) * 0.032 * idle;
      sculptureRef.current.rotation.y = Math.sin(t * 0.12) * 0.035 * idle + t * 0.007 * idle;
    }

    // Metallic sections settle into their final architectural positions.
    BLADES.forEach((blade, index) => {
      const group = bladeRefs.current[index];
      if (!group) return;
      const progress = easeOutCubic(smoothstep(1.85 + index * 0.16, 3.9 + index * 0.16, t));
      group.position.y = blade.targetY - (1 - progress) * 0.62;
      group.rotation.z = blade.tilt + (1 - progress) * 0.15;
      group.scale.setScalar(0.93 + 0.07 * progress);
    });

    if (coreMaterialRef.current) {
      coreMaterialRef.current.emissiveIntensity =
        0.16 + coreOn * 0.92 + Math.sin(t * 1.05) * 0.08 * coreOn;
    }
    if (coreRef.current) {
      coreRef.current.rotation.y = t * 0.16;
      coreRef.current.rotation.x = t * 0.045;
      coreRef.current.scale.setScalar(0.92 + 0.08 * reveal + Math.sin(t * 0.9) * 0.012 * coreOn);
    }
    if (cageRef.current) {
      cageRef.current.rotation.y = -t * 0.085;
      cageRef.current.rotation.z = t * 0.035;
    }
    if (cageMaterialRef.current) cageMaterialRef.current.opacity = 0.06 + 0.26 * reveal;
    if (haloRef.current) {
      haloRef.current.scale.setScalar(2.65 + 0.34 * coreOn + Math.sin(t * 0.72) * 0.055 * coreOn);
    }
    if (haloMaterialRef.current) {
      haloMaterialRef.current.opacity = 0.025 + 0.16 * coreOn + Math.sin(t * 0.72) * 0.018 * coreOn;
    }
    if (coreLightRef.current) {
      coreLightRef.current.intensity = 0.18 + 1.75 * coreOn + Math.sin(t * 0.9) * 0.14 * coreOn;
    }

    ORBITS.forEach((orbit, index) => {
      const group = orbitRefs.current[index];
      if (!group) return;
      group.rotation.y = t * orbit.speed * (0.2 + 0.8 * reveal);
      group.rotation.x = orbit.tiltX + Math.sin(t * orbit.wobble + index) * 0.035 * idle;
      group.rotation.z = orbit.tiltZ + Math.cos(t * orbit.wobble * 0.8 + index) * 0.025 * idle;
    });
    orbitMaterials.current.forEach((material, index) => {
      if (material) material.opacity = (0.16 + 0.5 * reveal) * (index === 1 ? 0.82 : 1);
    });

    travelRefs.current.forEach((group, index) => {
      if (!group) return;
      const angle = t * (0.16 + index * 0.035) + index * 2.1;
      const radius = 2.25 + index * 0.18;
      group.position.set(
        Math.cos(angle) * radius,
        0.2 + Math.sin(t * 0.22 + index) * 0.72,
        Math.sin(angle) * radius * 0.55 - 0.35,
      );
      group.visible = reveal > 0.08;
    });

    if (keyLightRef.current) keyLightRef.current.intensity = 0.24 + 2.65 * awake;
    if (rimLightRef.current) rimLightRef.current.intensity = 0.04 + 0.82 * awake;
    if (violetLightRef.current) violetLightRef.current.intensity = 0.38 * awake * reveal;
    if (roseLightRef.current) roseLightRef.current.intensity = 0.24 * awake * reveal;
    if (hemiRef.current) hemiRef.current.intensity = 0.015 + 0.13 * awake;
    if (wallGlowRef.current) wallGlowRef.current.opacity = 0.06 + 0.2 * awake;
    if (floorGlowRef.current) {
      floorGlowRef.current.opacity = 0.035 + 0.12 * awake + 0.05 * reveal;
    }
    shaftMaterials.current.forEach((material, index) => {
      if (material) material.opacity = [0.105, 0.072, 0.052][index] * (0.25 + 0.75 * awake);
    });
  });

  return (
    <group>
      <color attach="background" args={['#050808']} />
      <fogExp2 attach="fog" args={['#050808', 0.022]} />

      <hemisphereLight ref={hemiRef} args={['#b7d3d0', '#070a0a', 0.02]} />
      <directionalLight ref={keyLightRef} position={[4.2, 5.6, 6.4]} color="#f8ead6" intensity={0.2} />
      <directionalLight ref={rimLightRef} position={[-5.4, 2.4, -3.6]} color="#82ddf0" intensity={0.05} />
      <directionalLight ref={violetLightRef} position={[-4.4, 0.8, 3.0]} color="#7a64c4" intensity={0} />
      <directionalLight ref={roseLightRef} position={[4.8, -1.8, 3.0]} color="#b96d91" intensity={0} />

      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.7} position={[4.6, 4.4, 5.2]} scale={[6, 7, 1]} color="#f5efe1" />
        <Lightformer form="rect" intensity={4.1} position={[1.4, 5.8, 2.2]} scale={[0.65, 6, 1]} color="#fff8ec" />
        <Lightformer form="rect" intensity={2.35} position={[-6, 2.4, -1.2]} scale={[1.4, 7, 1]} color="#82ddf0" />
        <Lightformer form="rect" intensity={1.65} position={[0, -3.6, 4.2]} scale={[5, 1.2, 1]} color="#20b89a" />
        <Lightformer form="rect" intensity={1.05} position={[-5.2, 0.2, 4]} scale={[2.6, 5, 1]} color="#6250a6" />
        <Lightformer form="rect" intensity={0.8} position={[6, -1.2, 3.2]} scale={[1.8, 3.6, 1]} color="#b96d91" />
        <Lightformer form="rect" intensity={1.15} position={[0, 6.2, -4.2]} scale={[8, 2, 1]} color="#e9e2d6" />
        <Lightformer form="ring" intensity={0.9} position={[0, -5.4, 0]} scale={6} color="#d6c6a3" />
      </Environment>

      <ChamberArchitecture glowMaterialRef={wallGlowRef} />
      <LightShafts materialRefs={shaftMaterials} />

      {/* Reflective floor and soft procedural contact shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.84, 0]}>
        <planeGeometry args={[22, 22]} />
        <MeshReflectorMaterial
          resolution={512}
          blur={[260, 80]}
          mixBlur={1}
          mixStrength={38}
          roughness={0.92}
          depthScale={1.15}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color="#0a1011"
          metalness={0.72}
          mirror={0.42}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.828, 0]}>
        <circleGeometry args={[2.55, 64]} />
        <meshBasicMaterial
          map={glow}
          color="#000000"
          transparent
          opacity={0.58}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.82, 0]}>
        <circleGeometry args={[1.55, 64]} />
        <meshBasicMaterial
          map={glow}
          color="#000000"
          transparent
          opacity={0.55}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.818, 0]}>
        <planeGeometry args={[7.2, 7.2]} />
        <meshBasicMaterial
          ref={floorGlowRef}
          map={glow}
          color="#20b89a"
          transparent
          opacity={0.05}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>

      {/* Plinth */}
      <mesh position={[0, -1.77, 0]}>
        <cylinderGeometry args={[1.72, 1.86, 0.1, 64]} />
        <meshStandardMaterial color="#101718" metalness={0.82} roughness={0.32} envMapIntensity={1.2} />
      </mesh>
      <mesh position={[0, -1.708, 0]}>
        <torusGeometry args={[1.7, 0.012, 8, 96]} />
        <meshBasicMaterial color="#d6c6a3" transparent opacity={0.3} toneMapped={false} />
      </mesh>

      <group ref={sculptureRef}>
        {/* Central champagne spine */}
        <mesh position={[0, 0.15, 0]}>
          <cylinderGeometry args={[0.018, 0.018, 4.45, 8]} />
          <meshStandardMaterial color="#d6c6a3" metalness={1} roughness={0.18} envMapIntensity={1.5} />
        </mesh>

        {/* Champagne-alloy structural rails */}
        {[-1, 1].map((side) => (
          <RoundedBox
            key={side}
            args={[0.075, 2.95, 0.32]}
            radius={0.018}
            smoothness={2}
            position={[side * 1.67, 0.06, -0.46]}
            rotation={[0, side * 0.12, side * 0.055]}
          >
            <meshPhysicalMaterial
              color="#d6c6a3"
              metalness={1}
              roughness={0.28}
              roughnessMap={brushed}
              clearcoat={0.3}
              clearcoatRoughness={0.22}
              envMapIntensity={1.55}
            />
          </RoundedBox>
        ))}

        {/* Smoked-glass structural fins */}
        {[-1, 1].map((side) => (
          <mesh
            key={side}
            position={[side * 1.27, 0.18, -0.16]}
            rotation={[0, side * -0.16, side * 0.018]}
          >
            <boxGeometry args={[0.045, 3.45, 1.12]} />
            <meshPhysicalMaterial
              color="#0b1717"
              metalness={0.24}
              roughness={0.07}
              transparent
              opacity={0.34}
              envMapIntensity={1.25}
            />
          </mesh>
        ))}

        {/* Four precision titanium blades */}
        {BLADES.map((blade, index) => (
          <group key={blade.angle} rotation={[0, blade.angle, 0]}>
            <group
              ref={(node) => {
                bladeRefs.current[index] = node;
              }}
              position={[blade.radius, blade.targetY, 0]}
              rotation={[0, 0, blade.tilt]}
            >
              <RoundedBox args={[blade.width, blade.height, 0.46]} radius={0.026} smoothness={3}>
                <meshPhysicalMaterial
                  color="#7f8c8b"
                  metalness={0.97}
                  roughness={0.34}
                  roughnessMap={brushed}
                  clearcoat={0.32}
                  clearcoatRoughness={0.24}
                  envMapIntensity={1.45}
                />
              </RoundedBox>
              <mesh position={[blade.width * 0.34, 0, 0.238]}>
                <boxGeometry args={[0.012, blade.height * 0.91, 0.008]} />
                <meshStandardMaterial color="#f3ead6" metalness={1} roughness={0.12} envMapIntensity={1.7} />
              </mesh>
              <mesh position={[-blade.width * 0.3, 0, -0.238]}>
                <boxGeometry args={[0.008, blade.height * 0.82, 0.006]} />
                <meshStandardMaterial color="#82ddf0" metalness={1} roughness={0.16} envMapIntensity={1.5} />
              </mesh>
            </group>
          </group>
        ))}

        {/* Champagne collars */}
        {[1.62, -1.6].map((y) => (
          <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.7, 0.012, 8, 64]} />
            <meshStandardMaterial color="#d6c6a3" metalness={1} roughness={0.2} envMapIntensity={1.4} />
          </mesh>
        ))}
        <mesh position={[0, 1.64, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.76, 0.006, 6, 64]} />
          <meshBasicMaterial color="#82ddf0" transparent opacity={0.2} toneMapped={false} />
        </mesh>

        {/* Central intelligence core */}
        <group position={[0, 0.14, 0]}>
          <sprite ref={haloRef} scale={2.9}>
            <spriteMaterial
              ref={haloMaterialRef}
              map={glow}
              color="#3ee0c2"
              transparent
              opacity={0.08}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
              toneMapped={false}
            />
          </sprite>
          <mesh ref={coreRef}>
            <octahedronGeometry args={[0.42, 0]} />
            <meshPhysicalMaterial
              ref={coreMaterialRef}
              color="#0b3e37"
              emissive="#20b89a"
              emissiveIntensity={0.18}
              metalness={0.54}
              roughness={0.15}
              clearcoat={1}
              clearcoatRoughness={0.05}
              flatShading
              envMapIntensity={1.25}
            />
          </mesh>
          <mesh ref={cageRef} scale={1.18}>
            <octahedronGeometry args={[0.58, 0]} />
            <meshBasicMaterial
              ref={cageMaterialRef}
              color="#8ff5df"
              wireframe
              transparent
              opacity={0.14}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
          <pointLight ref={coreLightRef} color="#20b89a" intensity={0.25} distance={4.8} decay={2} />
        </group>

        {/* Orbital structures */}
        {ORBITS.map((orbit, index) => (
          <group key={orbit.radius} ref={(node) => { orbitRefs.current[index] = node; }} rotation={[orbit.tiltX, 0, orbit.tiltZ]}>
            <mesh>
              <torusGeometry args={[orbit.radius, index === 1 ? 0.008 : 0.01, 8, 160]} />
              <meshStandardMaterial
                ref={(node) => { orbitMaterials.current[index] = node; }}
                color={index === 0 ? '#82ddf0' : index === 1 ? '#d6c6a3' : '#9b8bdf'}
                emissive={index === 0 ? '#82ddf0' : index === 1 ? '#d6c6a3' : '#6250a6'}
                emissiveIntensity={0.5}
                metalness={0.8}
                roughness={0.24}
                transparent
                opacity={0.2}
                envMapIntensity={1.3}
              />
            </mesh>
            <mesh position={[orbit.radius, 0, 0]}>
              <sphereGeometry args={[0.034, 10, 10]} />
              <meshBasicMaterial color={index === 0 ? '#c4f1fa' : index === 1 ? '#f3ead6' : '#d99ab8'} toneMapped={false} />
            </mesh>
            <mesh position={[-orbit.radius * 0.72, 0, orbit.radius * 0.55]}>
              <sphereGeometry args={[0.022, 8, 8]} />
              <meshBasicMaterial color={index === 0 ? '#82ddf0' : '#20b89a'} toneMapped={false} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Travelling reflections: three restrained light nodes, never particles */}
      {['#82ddf0', '#d6c6a3', '#b96d91'].map((color, index) => (
        <group key={color} ref={(node) => { travelRefs.current[index] = node; }}>
          <pointLight color={color} intensity={0.45} distance={4.6} decay={2} />
          <mesh>
            <sphereGeometry args={[0.024, 8, 8]} />
            <meshBasicMaterial color={color} toneMapped={false} />
          </mesh>
        </group>
      ))}

      <ReadySignal onReady={onReady} />
    </group>
  );
}
