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

/* ------------------------------------------------------- contact / portal */

const CONTACT_CURVES = [
  new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-2.36, 1.28, 0.72),
    new THREE.Vector3(-1.26, 0.96, 1.38),
    new THREE.Vector3(-0.42, 0.44, 0.2),
  ),
  new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-2.4, -1.18, 0.66),
    new THREE.Vector3(-1.22, -0.86, 1.26),
    new THREE.Vector3(-0.36, -0.36, 0.2),
  ),
  new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(1.52, -1.9, 0.46),
    new THREE.Vector3(0.98, -0.98, 1.12),
    new THREE.Vector3(0.72, -0.68, 0.18),
  ),
];

export function ContactEnvironmentScene({ quality }: SceneProps) {
  const envRef = useEnvRef();
  const lite = quality === 'lite';
  const root = useRef<THREE.Group>(null);
  const portal = useRef<THREE.Group>(null);
  const outerRing = useRef<THREE.Group>(null);
  const innerRing = useRef<THREE.Group>(null);
  const core = useRef<THREE.Mesh>(null);
  const coreShell = useRef<THREE.Mesh>(null);
  const packetRefs = useRef<Array<THREE.Mesh | null>>([]);
  useRootMotion(root, { rotate: 0.06, tilt: 0.04, scrollYaw: 0.12, scrollDepth: 0.22 });

  useFrame((_state, delta) => {
    const dt = Math.min(0.05, Math.max(0.001, delta));
    const runtime = envRef.current;
    const { t, intro, scroll } = runtime;

    if (portal.current) {
      const progress = reveal(intro, 0.03);
      portal.current.rotation.x = (1 - progress) * 0.52 + Math.sin(t * 0.16) * 0.035;
      portal.current.rotation.y = (scroll - 0.5) * 0.26 + runtime.pointerX * 0.045;
      portal.current.scale.setScalar(0.72 + progress * 0.28 + scroll * 0.025);
      portal.current.position.y = 0.06 + Math.sin(t * 0.2) * 0.03;
    }
    if (outerRing.current) outerRing.current.rotation.z = t * 0.065 + scroll * 0.72;
    if (innerRing.current) innerRing.current.rotation.z = -t * 0.095 - scroll * 0.5;
    if (core.current) {
      const breath = 1 + Math.sin(t * 0.9) * 0.09;
      core.current.scale.setScalar(breath * reveal(intro, 0.12));
      core.current.rotation.y = t * 0.35;
    }
    if (coreShell.current) {
      coreShell.current.rotation.y = -t * 0.18;
      coreShell.current.rotation.x = t * 0.12;
    }
    packetRefs.current.forEach((packet, index) => {
      if (!packet) return;
      const curve = CONTACT_CURVES[index];
      if (!curve) return;
      const fraction = (t * 0.16 + index * 0.33 + scroll * 0.14) % 1;
      curve.getPoint(fraction, packet.position);
      const fade = Math.sin(Math.PI * fraction);
      packet.scale.setScalar((0.36 + fade * 0.88) * reveal(intro, 0.2 + index * 0.05));
      const material = packet.material as THREE.MeshBasicMaterial;
      material.opacity = 0.18 + fade * 0.8;
    });
    THREE.MathUtils.damp(root.current?.rotation.z ?? 0, 0, 1, dt);
  });

  return (
    <group ref={root}>
      {/* Curved incoming paths */}
      {CONTACT_CURVES.map((curve, index) => {
        const color = ['#36d8be', '#4f7fe0', '#72d9f2'][index] ?? '#36d8be';
        return (
          <mesh key={index}>
            <tubeGeometry args={[curve, lite ? 20 : 40, 0.017, 6, false]} />
            <meshPhysicalMaterial
              color={color}
              transparent
              opacity={0.5}
              roughness={0.12}
              metalness={0.4}
              clearcoat={1}
              clearcoatRoughness={0.14}
              envMapIntensity={1.7}
              emissive={color}
              emissiveIntensity={0.16}
            />
          </mesh>
        );
      })}
      {CONTACT_CURVES.map((_, index) => (
        <mesh
          key={index}
          ref={(node) => {
            packetRefs.current[index] = node;
          }}
          position={[-1.8 + index * 0.7, 0.4 - index * 0.5, 0.7]}
        >
          <sphereGeometry args={[0.06, 12, 10]} />
          <meshBasicMaterial color={index === 1 ? '#9bb8ff' : '#b8fff0'} transparent opacity={0.8} toneMapped={false} depthWrite={false} />
        </mesh>
      ))}

      {/* Single outer transmission arc */}
      <OrbitRing radius={2.28} tube={0.009} color="#72d9f2" metal={false} opacity={0.18} arc={Math.PI * 1.2} rotation={[0.22, 0.16, 0.2]} lite={lite} />

      {/* Smoked-glass connection portal */}
      <group ref={portal} position={[0.38, 0.06, 0]}>
        <mesh position={[0, 0, -0.08]}>
          <circleGeometry args={[1.06, 48]} />
          <meshPhysicalMaterial
            color="#14313c"
            transparent
            opacity={0.44}
            roughness={0.06}
            metalness={0.26}
            clearcoat={1}
            clearcoatRoughness={0.1}
            envMapIntensity={1.9}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>

        <group ref={outerRing}>
          <OrbitRing radius={1.24} tube={0.068} color="#5c696b" lite={lite} />
          {[0, 1, 2, 3, 4, 5].map((index) => {
            const angle = (index / 6) * Math.PI * 2;
            return (
              <mesh
                key={index}
                position={[Math.cos(angle) * 1.25, Math.sin(angle) * 1.25, 0.01]}
                rotation={[0, 0, angle + Math.PI / 2]}
              >
                <boxGeometry args={[0.16, 0.055, 0.1]} />
                <meshStandardMaterial {...metalMaterialProps('#6c797c', 0.24)} />
              </mesh>
            );
          })}
          {[0, 2, 4].map((index) => {
            const angle = (index / 6) * Math.PI * 2;
            return (
              <mesh key={index} position={[Math.cos(angle) * 1.25, Math.sin(angle) * 1.25, 0.07]} rotation={[0, 0, angle + Math.PI / 2]}>
                <boxGeometry args={[0.1, 0.014, 0.012]} />
                <meshBasicMaterial color="#82ddf0" toneMapped={false} />
              </mesh>
            );
          })}
        </group>

        <group ref={innerRing}>
          <OrbitRing radius={0.94} tube={0.024} color="#2dd4bf" metal={false} opacity={0.78} lite={lite} />
          <OrbitRing radius={0.66} tube={0.014} color="#72d9f2" metal={false} opacity={0.5} lite={lite} />
          <mesh position={[0.94, 0, 0]}>
            <sphereGeometry args={[0.06, 12, 10]} />
            <meshBasicMaterial color="#b8fff0" toneMapped={false} />
          </mesh>
        </group>

        <mesh ref={coreShell}>
          <sphereGeometry args={[0.24, 24, 18]} />
          <meshPhysicalMaterial
            color="#36d8be"
            transparent
            opacity={0.46}
            roughness={0.05}
            metalness={0.15}
            clearcoat={1}
            clearcoatRoughness={0.08}
            envMapIntensity={2}
            depthWrite={false}
          />
        </mesh>
        <mesh ref={core} position={[0, 0, 0.02]}>
          <icosahedronGeometry args={[0.145, 1]} />
          <meshBasicMaterial color="#eafff9" toneMapped={false} />
        </mesh>
      </group>

      <SignalNode position={[-2.05, 0.24, 0.55]} color="#36d8be" radius={0.032} />
      <SignalNode position={[2.0, 1.1, 0.25]} color="#72d9f2" radius={0.03} />
      <EnvGlow color="#36d8be" position={[0.38, 0.06, 0.28]} scale={2.7} opacity={0.34} speed={0.62} />
      <EnvGlow color="#4f7fe0" position={[0.38, 0.06, -0.1]} scale={2.2} opacity={0.2} speed={0.5} phase={1.3} />
      <EnvDust color="#36d8be" count={lite ? 18 : 30} radius={3.15} seed={37} opacity={0.27} />
    </group>
  );
}

/* ---------------------------------------------------- privacy / sealed vault */

const PRIVACY_BLADE_COUNT = 10;

export function PrivacyEnvironmentScene({ quality }: SceneProps) {
  const envRef = useEnvRef();
  const lite = quality === 'lite';
  const root = useRef<THREE.Group>(null);
  const bladeRefs = useRef<Array<THREE.Group | null>>([]);
  const vaultOuter = useRef<THREE.Group>(null);
  const vaultInner = useRef<THREE.Group>(null);
  const scan = useRef<THREE.Group>(null);
  const core = useRef<THREE.Group>(null);
  const coreShell = useRef<THREE.Mesh>(null);
  const coreInner = useRef<THREE.Mesh>(null);
  const bladeCount = lite ? 8 : PRIVACY_BLADE_COUNT;
  useRootMotion(root, { rotate: 0.065, tilt: 0.035, scrollYaw: 0.2, scrollDepth: 0.24 });

  useFrame((_state, delta) => {
    const dt = Math.min(0.05, Math.max(0.001, delta));
    const runtime = envRef.current;
    const { t, intro, scroll, pointerX } = runtime;

    bladeRefs.current.forEach((blade, index) => {
      if (!blade) return;
      const angle = (index / bladeCount) * Math.PI * 2;
      const progress = reveal(intro, 0.02 + index * 0.035);
      blade.rotation.z = angle + (1 - progress) * 0.62 + scroll * 0.3 + Math.sin(t * 0.16 + index * 0.6) * 0.012;
      blade.scale.setScalar(0.9 + progress * 0.1);
    });

    if (vaultOuter.current) vaultOuter.current.rotation.z = t * 0.045 + scroll * 0.62;
    if (vaultInner.current) vaultInner.current.rotation.z = -t * 0.065 - scroll * 0.42;
    if (scan.current) scan.current.rotation.z = t * 0.22 + scroll * 1.3;
    if (core.current) {
      const progress = reveal(intro, 0);
      core.current.rotation.y = t * 0.24 + scroll * 1.4;
      core.current.rotation.x = Math.sin(t * 0.14) * 0.12 + pointerX * 0.05;
      core.current.scale.setScalar(0.74 + progress * 0.26);
      core.current.position.y = 0.02 + Math.sin(t * 0.24) * 0.028;
    }
    if (coreShell.current) {
      coreShell.current.scale.setScalar(1 + Math.sin(t * 0.8) * 0.045);
    }
    if (coreInner.current) {
      coreInner.current.rotation.y = -t * 0.5;
      coreInner.current.scale.setScalar(1 + Math.sin(t * 1.05) * 0.06);
    }
    THREE.MathUtils.damp(root.current?.rotation.z ?? 0, 0, 1, dt);
  });

  const arc = (Math.PI * 2) / Math.min(3, bladeCount);

  return (
    <group ref={root}>
      {/* Frosted iris blades */}
      {Array.from({ length: bladeCount }, (_, index) => {
        const angle = (index / bladeCount) * Math.PI * 2;
        return (
          <group
            key={index}
            ref={(node) => {
              bladeRefs.current[index] = node;
            }}
            rotation={[0, 0, angle]}
          >
            <GlassSlab
              size={[0.43, 1.06, 0.038]}
              position={[0, 1.05, index % 2 === 0 ? 0.0 : -0.035]}
              rotation={[0, 0, 0.34]}
              color={index % 2 === 0 ? '#82ddf0' : '#9078c5'}
              opacity={index % 2 === 0 ? 0.3 : 0.25}
              stripColor={index % 2 === 0 ? '#82ddf0' : '#cf7da3'}
              stripSide="top"
              stripOpacity={0.46}
            />
          </group>
        );
      })}

      {/* Counter-rotating vault rings */}
      <group ref={vaultOuter} position={[0, 0.02, 0.06]}>
        {[0, 1, 2].map((index) => (
          <OrbitRing
            key={index}
            radius={1.72}
            tube={0.062}
            color="#4f5c5e"
            arc={arc * 0.8}
            rotation={[0, 0, index * arc]}
            lite={lite}
          />
        ))}
        <OrbitRing radius={1.58} tube={0.013} color="#82ddf0" metal={false} opacity={0.42} arc={Math.PI * 0.72} rotation={[0, 0, 0.55]} lite={lite} />
        <OrbitRing radius={1.58} tube={0.013} color="#82ddf0" metal={false} opacity={0.42} arc={Math.PI * 0.72} rotation={[0, 0, 0.55 + (Math.PI * 2) / 3]} lite={lite} />
        <OrbitRing radius={1.58} tube={0.013} color="#82ddf0" metal={false} opacity={0.42} arc={Math.PI * 0.72} rotation={[0, 0, 0.55 + ((Math.PI * 2) / 3) * 2]} lite={lite} />
      </group>
      <group ref={vaultInner} position={[0, 0.02, -0.02]}>
        <OrbitRing radius={1.36} tube={0.02} color="#9078c5" metal={false} opacity={0.46} arc={Math.PI * 1.26} rotation={[0, 0, 0.4]} lite={lite} />
        <OrbitRing radius={1.36} tube={0.02} color="#9078c5" metal={false} opacity={0.3} arc={Math.PI * 0.8} rotation={[0, 0, 2.5]} lite={lite} />
        <OrbitRing radius={0.56} tube={0.022} color="#eaf6f8" metal={false} opacity={0.4} lite={lite} />
      </group>

      {/* Scan arc */}
      <group ref={scan} position={[0, 0.02, 0.18]}>
        <OrbitRing radius={1.94} tube={0.012} color="#36d8be" metal={false} opacity={0.58} arc={Math.PI * 0.54} lite={lite} />
        <mesh position={[Math.cos(Math.PI * 0.54) * 1.94, Math.sin(Math.PI * 0.54) * 1.94, 0]}>
          <sphereGeometry args={[0.055, 12, 10]} />
          <meshBasicMaterial color="#c8fff3" toneMapped={false} />
        </mesh>
      </group>

      {/* Icy core */}
      <group ref={core} position={[0, 0.02, 0.14]}>
        <mesh ref={coreShell}>
          <icosahedronGeometry args={[0.31, 1]} />
          <meshPhysicalMaterial
            color="#82ddf0"
            transparent
            opacity={0.5}
            roughness={0.06}
            metalness={0.18}
            clearcoat={1}
            clearcoatRoughness={0.08}
            envMapIntensity={2}
            flatShading
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
        <mesh ref={coreInner} scale={[0.7, 1.12, 0.7]}>
          <octahedronGeometry args={[0.3, 0]} />
          <meshStandardMaterial color="#cfeaf2" metalness={0.6} roughness={0.18} envMapIntensity={1.8} flatShading />
        </mesh>
        <mesh position={[0, 0, 0.2]}>
          <sphereGeometry args={[0.065, 12, 10]} />
          <meshBasicMaterial color="#eafff9" toneMapped={false} />
        </mesh>
      </group>

      {/* Alignment hairlines */}
      <LightBeam from={[-2.32, 0.02, 0.16]} to={[-1.92, 0.02, 0.16]} color={IVORY} opacity={0.22} thickness={0.008} />
      <LightBeam from={[1.92, 0.02, 0.16]} to={[2.32, 0.02, 0.16]} color={IVORY} opacity={0.22} thickness={0.008} />
      <SignalNode position={[-1.84, 1.38, 0.22]} color="#82ddf0" radius={0.032} />
      <SignalNode position={[1.78, -1.28, 0.34]} color="#9078c5" radius={0.03} />

      <EnvGlow color="#82ddf0" position={[0, 0.02, 0.2]} scale={2.2} opacity={0.34} speed={0.66} />
      <EnvGlow color="#9078c5" position={[0, 0.02, -0.2]} scale={3.0} opacity={0.22} speed={0.48} phase={1.1} />
      <EnvDust color="#82ddf0" count={lite ? 16 : 28} radius={3.15} seed={41} opacity={0.27} />
    </group>
  );
}
