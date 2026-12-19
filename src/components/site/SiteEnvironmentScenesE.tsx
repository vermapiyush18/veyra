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
  RuleLines,
  SignalNode,
  metalMaterialProps,
  useRootMotion,
  type SceneProps,
} from './site-environment-parts';

/* ---------------------------------------------------------- terms / balance */

export function TermsEnvironmentScene({ quality }: SceneProps) {
  const envRef = useEnvRef();
  const lite = quality === 'lite';
  const root = useRef<THREE.Group>(null);
  const pivot = useRef<THREE.Group>(null);
  const leftSlab = useRef<THREE.Group>(null);
  const rightSlab = useRef<THREE.Group>(null);
  const axisBead = useRef<THREE.Mesh>(null);
  const beamBead = useRef<THREE.Mesh>(null);
  const rules = useRef<THREE.Group>(null);
  useRootMotion(root, { rotate: 0.065, tilt: 0.035, scrollYaw: 0.15, scrollDepth: 0.22 });

  useFrame((_state, delta) => {
    const dt = Math.min(0.05, Math.max(0.001, delta));
    const runtime = envRef.current;
    const { t, intro, scroll } = runtime;

    if (pivot.current) {
      const progress = reveal(intro, 0.04);
      const target = Math.sin(t * 0.24) * 0.042 + (scroll - 0.5) * -0.15;
      pivot.current.rotation.z = THREE.MathUtils.damp(pivot.current.rotation.z, target, 2.4, dt);
      pivot.current.position.y = 0.58 - (1 - progress) * 0.36 + Math.sin(t * 0.2) * 0.016;
      pivot.current.scale.setScalar(0.88 + progress * 0.12);
    }
    const tilt = pivot.current?.rotation.z ?? 0;
    if (leftSlab.current) leftSlab.current.rotation.z = -tilt + Math.sin(t * 0.3) * 0.012;
    if (rightSlab.current) rightSlab.current.rotation.z = -tilt + Math.sin(t * 0.3 + 1.1) * 0.012;
    if (rules.current) {
      rules.current.rotation.z = t * 0.03 + scroll * 0.36;
      rules.current.rotation.y = (scroll - 0.5) * 0.18;
    }
    if (axisBead.current) {
      const fraction = (t * 0.22 + scroll * 0.35) % 1;
      axisBead.current.position.y = 1.02 - fraction * 2.36;
      axisBead.current.scale.setScalar((0.4 + Math.sin(Math.PI * fraction) * 0.8) * reveal(intro, 0.2));
    }
    if (beamBead.current) {
      beamBead.current.position.x = Math.sin(t * 0.44) * 1.18;
      beamBead.current.scale.setScalar(0.75 + Math.sin(t * 0.9) * 0.12);
    }
  });

  return (
    <group ref={root}>
      {/* Rule arcs */}
      <group ref={rules} position={[0, 0.16, -0.34]}>
        <OrbitRing radius={1.66} tube={0.014} color="#4f7fe0" metal={false} opacity={0.45} arc={Math.PI * 1.14} rotation={[0.18, 0.22, 0.6]} lite={lite} />
        <OrbitRing radius={1.96} tube={0.02} color="#5c696b" arc={Math.PI * 1.34} rotation={[-0.16, 0.15, 2.2]} lite={lite} />
        <OrbitRing radius={2.24} tube={0.01} color="#82ddf0" metal={false} opacity={0.26} arc={Math.PI * 1.04} rotation={[0.3, -0.2, 4.0]} lite={lite} />
      </group>

      {/* Titanium pillar and base */}
      <mesh position={[0, -0.3, 0.02]}>
        <boxGeometry args={[0.11, 2.82, 0.14]} />
        <meshStandardMaterial {...metalMaterialProps('#6f7c7f', 0.22)} />
      </mesh>
      <mesh position={[0, -1.76, 0.02]}>
        <boxGeometry args={[0.78, 0.16, 0.44]} />
        <meshStandardMaterial {...metalMaterialProps('#3d484b', 0.32)} />
      </mesh>
      <mesh position={[0, 1.16, 0.02]}>
        <boxGeometry args={[0.4, 0.08, 0.28]} />
        <meshStandardMaterial {...metalMaterialProps('#6f7c7f', 0.22)} />
      </mesh>
      <mesh position={[0, -0.26, 0.096]}>
        <boxGeometry args={[0.014, 2.35, 0.01]} />
        <meshBasicMaterial color="#72d9f2" transparent opacity={0.35} toneMapped={false} />
      </mesh>
      <mesh ref={axisBead} position={[0, 0.7, 0.105]}>
        <sphereGeometry args={[0.05, 12, 10]} />
        <meshBasicMaterial color="#b8fff0" toneMapped={false} />
      </mesh>
      <LightBeam from={[-2.36, -1.76, 0.02]} to={[2.36, -1.76, 0.02]} color="#72d9f2" opacity={0.2} thickness={0.01} />
      <LightBeam from={[-2.36, -1.74, 0.02]} to={[-2.36, -1.5, 0.02]} color={IVORY} opacity={0.26} thickness={0.009} />
      <LightBeam from={[2.36, -1.74, 0.02]} to={[2.36, -1.5, 0.02]} color={IVORY} opacity={0.26} thickness={0.009} />

      {/* Balance beam and suspended slabs */}
      <group ref={pivot} position={[0, 0.58, 0.12]}>
        <mesh>
          <boxGeometry args={[3.22, 0.075, 0.12]} />
          <meshStandardMaterial {...metalMaterialProps('#7a8789', 0.2)} />
        </mesh>
        <mesh position={[0, 0, 0.07]}>
          <boxGeometry args={[3.06, 0.012, 0.012]} />
          <meshBasicMaterial color="#36d8be" transparent opacity={0.46} toneMapped={false} />
        </mesh>
        <mesh ref={beamBead} position={[0, 0.06, 0.09]}>
          <octahedronGeometry args={[0.07, 0]} />
          <meshBasicMaterial color="#f0e2c2" toneMapped={false} />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.115, 16, 12]} />
          <meshStandardMaterial {...metalMaterialProps('#566366', 0.22)} />
        </mesh>

        <group ref={leftSlab} position={[-1.4, -0.78, 0.0]}>
          <LightBeam from={[-0.26, 0.46, 0]} to={[-0.26, 0.78, 0]} color="#7c898c" opacity={0.8} thickness={0.011} metal />
          <LightBeam from={[0.26, 0.46, 0]} to={[0.26, 0.78, 0]} color="#7c898c" opacity={0.8} thickness={0.011} metal />
          <GlassSlab
            size={[0.74, 0.96, 0.06]}
            color="#4f7fe0"
            opacity={0.32}
            stripColor="#82ddf0"
            stripSide="right"
            stripOpacity={0.65}
          >
            <RuleLines width={0.4} count={lite ? 2 : 3} position={[0, 0.14, 0.038]} gap={0.13} opacity={0.28} />
            <mesh position={[0, -0.36, 0.04]}>
              <boxGeometry args={[0.075, 0.075, 0.02]} />
              <meshBasicMaterial color="#82ddf0" toneMapped={false} />
            </mesh>
          </GlassSlab>
        </group>

        <group ref={rightSlab} position={[1.4, -0.78, 0.0]}>
          <LightBeam from={[-0.26, 0.46, 0]} to={[-0.26, 0.78, 0]} color="#7c898c" opacity={0.8} thickness={0.011} metal />
          <LightBeam from={[0.26, 0.46, 0]} to={[0.26, 0.78, 0]} color="#7c898c" opacity={0.8} thickness={0.011} metal />
          <GlassSlab
            size={[0.74, 0.96, 0.06]}
            color="#2dd4bf"
            opacity={0.3}
            stripColor="#36d8be"
            stripSide="left"
            stripOpacity={0.65}
          >
            <RuleLines width={0.4} count={lite ? 2 : 3} position={[0, 0.14, 0.038]} gap={0.13} opacity={0.28} />
            <mesh position={[0, -0.36, 0.04]}>
              <boxGeometry args={[0.075, 0.075, 0.02]} />
              <meshBasicMaterial color="#36d8be" toneMapped={false} />
            </mesh>
          </GlassSlab>
        </group>
      </group>

      <SignalNode position={[-2.04, 1.02, 0.28]} color="#4f7fe0" radius={0.032} />
      <SignalNode position={[2.02, -0.94, 0.32]} color="#2dd4bf" radius={0.03} />
      <EnvGlow color="#4f7fe0" position={[0, 0.1, -0.14]} scale={2.85} opacity={0.25} speed={0.52} />
      <EnvGlow color="#f0e2c2" position={[0, 0.58, 0.2]} scale={1.35} opacity={0.24} speed={0.72} phase={0.9} />
      <EnvDust color="#82ddf0" count={lite ? 16 : 28} radius={3.15} seed={43} opacity={0.25} />
    </group>
  );
}

/* -------------------------------------------------------- cookies / tokens */

const TOKEN_RINGS = [
  { radius: 1.18, tube: 0.015, ringColor: '#c7b38b', ringMetal: true, tilt: [1.02, 0.14, 0.25] as const, speed: 0.22, tokens: 3, tokenColor: '#cf7da3', tokenMetal: false, delay: 0.04 },
  { radius: 1.56, tube: 0.014, ringColor: '#d6c6a3', ringMetal: false, tilt: [-0.98, 0.34, -0.2] as const, speed: -0.16, tokens: 4, tokenColor: '#d6c6a3', tokenMetal: true, delay: 0.1 },
  { radius: 1.94, tube: 0.012, ringColor: '#9078c5', ringMetal: false, tilt: [0.84, -0.38, 0.5] as const, speed: 0.11, tokens: 3, tokenColor: '#9b8bdf', tokenMetal: false, delay: 0.16 },
];

export function CookiesEnvironmentScene({ quality }: SceneProps) {
  const envRef = useEnvRef();
  const lite = quality === 'lite';
  const root = useRef<THREE.Group>(null);
  const hub = useRef<THREE.Group>(null);
  const hubCore = useRef<THREE.Mesh>(null);
  const tiltRefs = useRef<Array<THREE.Group | null>>([]);
  const spinRefs = useRef<Array<THREE.Group | null>>([]);
  const tokenRefs = useRef<Array<THREE.Group | null>>([]);
  const rings = lite ? TOKEN_RINGS.slice(0, 2) : TOKEN_RINGS;
  useRootMotion(root, { rotate: 0.07, tilt: 0.04, scrollYaw: 0.16, scrollDepth: 0.24 });

  useFrame(() => {
    const runtime = envRef.current;
    const { t, intro, scroll, pointerX } = runtime;

    rings.forEach((ring, index) => {
      const tilt = tiltRefs.current[index];
      const spin = spinRefs.current[index];
      if (!tilt || !spin) return;
      const progress = reveal(intro, ring.delay);
      spin.rotation.z = t * ring.speed + scroll * ring.speed * 2.6;
      tilt.rotation.x = ring.tilt[0] + (scroll - 0.5) * 0.34;
      tilt.rotation.y = ring.tilt[1] + pointerX * 0.08;
      tilt.rotation.z = ring.tilt[2] + Math.sin(t * 0.17 + index) * 0.03;
      tilt.scale.setScalar(0.6 + progress * 0.4 + scroll * 0.025);
      for (let tokenIndex = 0; tokenIndex < ring.tokens; tokenIndex += 1) {
        const token = tokenRefs.current[index * 10 + tokenIndex];
        if (!token) continue;
        token.rotation.x = t * 0.35 * (tokenIndex % 2 === 0 ? 1 : -1);
        token.rotation.y = t * 0.42 + tokenIndex * 0.7;
      }
    });

    if (hub.current) {
      const progress = reveal(intro, 0);
      hub.current.rotation.y = t * 0.2 + scroll * 0.8;
      hub.current.rotation.z = Math.sin(t * 0.16) * 0.16;
      hub.current.scale.setScalar(0.72 + progress * 0.28);
      hub.current.position.y = 0.02 + Math.sin(t * 0.22) * 0.035;
    }
    if (hubCore.current) {
      hubCore.current.scale.setScalar(1 + Math.sin(t * 0.85) * 0.08);
      hubCore.current.rotation.x = t * 0.3;
    }
  });

  return (
    <group ref={root}>
      {rings.map((ring, ringIndex) => (
        <group
          key={ring.radius}
          ref={(node) => {
            tiltRefs.current[ringIndex] = node;
          }}
          position={[0, 0.02, 0.02]}
          rotation={[...ring.tilt]}
        >
          <group
            ref={(node) => {
              spinRefs.current[ringIndex] = node;
            }}
          >
            <OrbitRing
              radius={ring.radius}
              tube={ring.tube}
              color={ring.ringColor}
              metal={ring.ringMetal}
              opacity={0.46}
              lite={lite}
            />
            {Array.from({ length: ring.tokens }, (_, tokenIndex) => {
              const angle = (tokenIndex / ring.tokens) * Math.PI * 2 + ringIndex * 0.8;
              const tokenRadius = tokenIndex % 2 === 0 ? 0.135 : 0.11;
              return (
                <group
                  key={tokenIndex}
                  ref={(node) => {
                    tokenRefs.current[ringIndex * 10 + tokenIndex] = node;
                  }}
                  position={[Math.cos(angle) * ring.radius, Math.sin(angle) * ring.radius, 0]}
                >
                  <mesh>
                    <cylinderGeometry args={[tokenRadius, tokenRadius * 0.92, 0.055, 14]} />
                    {ring.tokenMetal ? (
                      <meshStandardMaterial color={ring.tokenColor} metalness={0.84} roughness={0.24} envMapIntensity={1.6} />
                    ) : (
                      <meshPhysicalMaterial
                        color={ring.tokenColor}
                        transparent
                        opacity={0.56}
                        roughness={0.08}
                        metalness={0.18}
                        clearcoat={1}
                        clearcoatRoughness={0.1}
                        envMapIntensity={1.8}
                        side={THREE.DoubleSide}
                        depthWrite={false}
                      />
                    )}
                  </mesh>
                  <mesh position={[tokenRadius * 0.36, tokenRadius * 0.28, 0.032]}>
                    <sphereGeometry args={[tokenRadius * 0.2, 8, 6]} />
                    <meshBasicMaterial color={ring.tokenMetal ? '#3b4547' : '#d6c6a3'} toneMapped={false} />
                  </mesh>
                  {!lite && (
                    <mesh position={[-tokenRadius * 0.34, -tokenRadius * 0.22, 0.032]}>
                      <sphereGeometry args={[tokenRadius * 0.17, 8, 6]} />
                      <meshBasicMaterial color={ring.tokenMetal ? '#3b4547' : '#f1ece2'} transparent opacity={0.7} toneMapped={false} />
                    </mesh>
                  )}
                </group>
              );
            })}
          </group>
        </group>
      ))}

      {/* Champagne hub */}
      <group ref={hub} position={[0, 0.02, 0.06]}>
        <mesh>
          <icosahedronGeometry args={[0.34, 0]} />
          <meshStandardMaterial color="#c7b38b" metalness={0.78} roughness={0.22} envMapIntensity={1.75} flatShading />
        </mesh>
        <mesh ref={hubCore} position={[0, 0, 0.22]}>
          <sphereGeometry args={[0.13, 16, 12]} />
          <meshPhysicalMaterial
            color="#cf7da3"
            transparent
            opacity={0.62}
            roughness={0.06}
            metalness={0.2}
            clearcoat={1}
            envMapIntensity={2}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[0, 0, 0.33]}>
          <sphereGeometry args={[0.052, 12, 10]} />
          <meshBasicMaterial color="#eafff9" toneMapped={false} />
        </mesh>
        <OrbitRing radius={0.56} tube={0.012} color="#d6c6a3" metal={false} opacity={0.36} rotation={[1.1, 0.2, 0.3]} lite={lite} />
      </group>

      <SignalNode position={[-2.02, 1.18, 0.36]} color="#cf7da3" radius={0.032} />
      <SignalNode position={[1.96, -1.12, 0.28]} color="#d6c6a3" radius={0.03} />
      <EnvGlow color="#cf7da3" position={[0, 0.02, -0.1]} scale={2.75} opacity={0.27} speed={0.5} />
      <EnvGlow color="#d6c6a3" position={[0, 0.02, 0.3]} scale={1.55} opacity={0.28} speed={0.74} phase={1.2} />
      <EnvDust color="#cf7da3" count={lite ? 16 : 28} radius={3.2} seed={47} opacity={0.26} />
    </group>
  );
}
