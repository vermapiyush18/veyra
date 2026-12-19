'use client';

import { useMemo, useRef, type ReactNode, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useEnvRef, reveal } from './site-environment-runtime';

export type Vec3 = [number, number, number];
export type SceneProps = { quality: 'high' | 'lite' };

export const IVORY = '#f1ece2';
export const DARK_METAL = '#4b5759';

export function glassMaterialProps(color: string, opacity = 0.32) {
  return {
    color,
    transparent: true,
    opacity,
    roughness: 0.1,
    metalness: 0.16,
    clearcoat: 1,
    clearcoatRoughness: 0.12,
    envMapIntensity: 1.8,
    side: THREE.DoubleSide,
    depthWrite: opacity > 0.68,
  };
}

export function metalMaterialProps(color = DARK_METAL, roughness = 0.26) {
  return {
    color,
    metalness: 0.88,
    roughness,
    envMapIntensity: 1.55,
  };
}

/** A glass slab with an optional thin luminous accent strip. */
export function GlassSlab({
  size,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  color,
  opacity = 0.32,
  metal = false,
  stripColor,
  stripOpacity = 0.65,
  stripSide = 'right',
  metalColor = DARK_METAL,
  children,
}: {
  size: Vec3;
  position?: Vec3;
  rotation?: Vec3;
  color: string;
  opacity?: number;
  metal?: boolean;
  stripColor?: string;
  stripOpacity?: number;
  stripSide?: 'right' | 'left' | 'top' | 'none';
  metalColor?: string;
  children?: ReactNode;
}) {
  const [w, h, d] = size;
  return (
    <group position={position} rotation={rotation}>
      <mesh>
        <boxGeometry args={size} />
        {metal ? (
          <meshStandardMaterial {...metalMaterialProps(metalColor)} />
        ) : (
          <meshPhysicalMaterial {...glassMaterialProps(color, opacity)} />
        )}
      </mesh>
      {stripColor && stripSide !== 'none' && (
        <mesh
          position={
            stripSide === 'right'
              ? [w / 2 - 0.012, 0, d / 2 + 0.004]
              : stripSide === 'left'
                ? [-w / 2 + 0.012, 0, d / 2 + 0.004]
                : [0, h / 2 - 0.012, d / 2 + 0.004]
          }
        >
          <boxGeometry
            args={stripSide === 'top' ? [w * 0.92, 0.012, 0.008] : [0.012, h * 0.88, 0.008]}
          />
          <meshBasicMaterial color={stripColor} transparent opacity={stripOpacity} toneMapped={false} depthWrite={false} />
        </mesh>
      )}
      {children}
    </group>
  );
}

/** A rectangular metal or emissive line frame in the XY plane. */
export function RectFrame({
  width,
  height,
  thickness = 0.045,
  depth = 0.05,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  color = DARK_METAL,
  metal = true,
  opacity = 1,
  materialColor,
}: {
  width: number;
  height: number;
  thickness?: number;
  depth?: number;
  position?: Vec3;
  rotation?: Vec3;
  color?: string;
  metal?: boolean;
  opacity?: number;
  materialColor?: string;
}) {
  const bars: Array<{ p: Vec3; s: Vec3 }> = [
    { p: [0, height / 2 - thickness / 2, 0], s: [width, thickness, depth] },
    { p: [0, -height / 2 + thickness / 2, 0], s: [width, thickness, depth] },
    { p: [-width / 2 + thickness / 2, 0, 0], s: [thickness, height - thickness * 2, depth] },
    { p: [width / 2 - thickness / 2, 0, 0], s: [thickness, height - thickness * 2, depth] },
  ];
  return (
    <group position={position} rotation={rotation}>
      {bars.map((bar, index) => (
        <mesh key={index} position={bar.p}>
          <boxGeometry args={bar.s} />
          {metal ? (
            <meshStandardMaterial
              color={materialColor ?? color}
              metalness={0.86}
              roughness={0.26}
              envMapIntensity={1.5}
            />
          ) : (
            <meshBasicMaterial color={color} transparent opacity={opacity} toneMapped={false} depthWrite={false} />
          )}
        </mesh>
      ))}
    </group>
  );
}

/** A thin luminous/emissive beam between two points. */
export function LightBeam({
  from,
  to,
  color,
  opacity = 0.45,
  thickness = 0.012,
  metal = false,
}: {
  from: Vec3;
  to: Vec3;
  color: string;
  opacity?: number;
  thickness?: number;
  metal?: boolean;
}) {
  const [ax, ay, az] = from;
  const [bx, by, bz] = to;
  const geometry = useMemo(() => {
    const start = new THREE.Vector3(ax, ay, az);
    const end = new THREE.Vector3(bx, by, bz);
    const length = Math.max(0.001, start.distanceTo(end));
    const midpoint = start.clone().add(end).multiplyScalar(0.5);
    const quaternion = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      end.clone().sub(start).normalize(),
    );
    return { length, midpoint, quaternion };
  }, [ax, ay, az, bx, by, bz]);

  return (
    <mesh position={geometry.midpoint} quaternion={geometry.quaternion}>
      <boxGeometry args={[thickness, geometry.length, thickness]} />
      {metal ? (
        <meshStandardMaterial color={color} metalness={0.86} roughness={0.26} envMapIntensity={1.4} />
      ) : (
        <meshBasicMaterial color={color} transparent opacity={opacity} toneMapped={false} depthWrite={false} />
      )}
    </mesh>
  );
}

/** Small emissive node with a metallic base. */
export function SignalNode({
  position = [0, 0, 0],
  color,
  radius = 0.055,
  metalColor = DARK_METAL,
  pulse = true,
}: {
  position?: Vec3;
  color: string;
  radius?: number;
  metalColor?: string;
  pulse?: boolean;
}) {
  const envRef = useEnvRef();
  const mesh = useRef<THREE.Mesh>(null);
  useFrame(() => {
    if (!mesh.current || !pulse) return;
    const scale = 1 + Math.sin(envRef.current.t * 1.1 + position[0] * 2 + position[1]) * 0.1;
    mesh.current.scale.setScalar(scale);
  });
  return (
    <group position={position}>
      <mesh>
        <sphereGeometry args={[radius * 1.9, 12, 10]} />
        <meshStandardMaterial {...metalMaterialProps(metalColor, 0.3)} />
      </mesh>
      <mesh ref={mesh}>
        <sphereGeometry args={[radius, 14, 12]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
    </group>
  );
}

/** A ring with a metallic or emissive finish. */
export function OrbitRing({
  radius,
  tube = 0.02,
  color,
  metal = true,
  opacity = 1,
  radialSegments = 8,
  tubularSegments,
  arc = Math.PI * 2,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  lite = false,
}: {
  radius: number;
  tube?: number;
  color: string;
  metal?: boolean;
  opacity?: number;
  radialSegments?: number;
  tubularSegments?: number;
  arc?: number;
  position?: Vec3;
  rotation?: Vec3;
  lite?: boolean;
}) {
  const segments = tubularSegments ?? (lite ? 48 : 96);
  return (
    <mesh position={position} rotation={rotation}>
      <torusGeometry args={[radius, tube, lite ? 6 : radialSegments, segments, arc]} />
      {metal ? (
        <meshStandardMaterial color={color} metalness={0.86} roughness={0.24} envMapIntensity={1.6} />
      ) : (
        <meshBasicMaterial color={color} transparent opacity={opacity} toneMapped={false} depthWrite={false} />
      )}
    </mesh>
  );
}

/**
 * Editorial rule lines on a glass pane. Keeps its own group so it can sit on
 * the front face of a slab.
 */
export function RuleLines({
  width,
  count = 5,
  position = [0, 0, 0.022],
  color = IVORY,
  opacity = 0.24,
  gap = 0.14,
  align = 'left',
}: {
  width: number;
  count?: number;
  position?: Vec3;
  color?: string;
  opacity?: number;
  gap?: number;
  align?: 'left' | 'center';
}) {
  return (
    <group position={position}>
      {Array.from({ length: count }, (_, index) => {
        const lineWidth = width * (index % 3 === 2 ? 0.62 : index === 0 ? 0.45 : 0.82);
        return (
          <mesh
            key={index}
            position={[align === 'center' ? 0 : -width / 2 + lineWidth / 2, (index - (count - 1) / 2) * gap, 0]}
          >
            <boxGeometry args={[lineWidth, index === 0 ? 0.022 : 0.012, 0.006]} />
            <meshBasicMaterial color={color} transparent opacity={index === 0 ? opacity * 1.3 : opacity} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
}

/**
 * Adds a damped intro scale and slight vertical drop to a group. Useful for
 * staggered reveals without re-rendering React state.
 */
export function RevealGroup({
  delay = 0,
  drop = 0.45,
  scaleFrom = 0.88,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  children,
}: {
  delay?: number;
  drop?: number;
  scaleFrom?: number;
  position?: Vec3;
  rotation?: Vec3;
  children: ReactNode;
}) {
  const envRef = useEnvRef();
  const group = useRef<THREE.Group>(null);
  const base = useRef<Vec3>(position);
  const baseRotation = useRef<Vec3>(rotation);

  useFrame(() => {
    if (!group.current) return;
    const progress = reveal(envRef.current.intro, delay);
    group.current.position.set(
      base.current[0],
      base.current[1] - (1 - progress) * drop,
      base.current[2],
    );
    group.current.rotation.set(
      baseRotation.current[0] + (1 - progress) * 0.22,
      baseRotation.current[1],
      baseRotation.current[2] + (1 - progress) * -0.16,
    );
    group.current.scale.setScalar(scaleFrom + progress * (1 - scaleFrom));
  });

  return (
    <group ref={group} position={position} rotation={rotation}>
      {children}
    </group>
  );
}

/** Shared gentle root motion for a scene. */
export function useRootMotion(
  root: RefObject<THREE.Group | null>,
  {
    rotate = 0.09,
    tilt = 0.045,
    scrollYaw = 0.16,
    scrollDepth = 0.22,
    baseY = 0,
  }: {
    rotate?: number;
    tilt?: number;
    scrollYaw?: number;
    scrollDepth?: number;
    baseY?: number;
  } = {},
) {
  const envRef = useEnvRef();
  useFrame((_state, delta) => {
    const group = root.current;
    if (!group) return;
    const dt = Math.min(0.05, Math.max(0.001, delta));
    const runtime = envRef.current;
    const settle = reveal(runtime.intro, 0);
    group.rotation.y = THREE.MathUtils.damp(
      group.rotation.y,
      runtime.pointerX * rotate + (runtime.scroll - 0.5) * scrollYaw,
      2.2,
      dt,
    );
    group.rotation.x = THREE.MathUtils.damp(
      group.rotation.x,
      -runtime.pointerY * tilt + Math.sin(runtime.t * 0.11) * 0.018,
      2.2,
      dt,
    );
    group.position.z = THREE.MathUtils.damp(group.position.z, (runtime.scroll - 0.5) * scrollDepth, 2, dt);
    group.position.y = THREE.MathUtils.damp(
      group.position.y,
      baseY + Math.sin(runtime.t * 0.16) * 0.035 - (1 - settle) * 0.25,
      2,
      dt,
    );
  });
}

export { useEnvRef };
