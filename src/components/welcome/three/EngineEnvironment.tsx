'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { clamp01, computeEngineState, type TimelineHandle } from '../timeline';
import { createRadialGlowTexture, createShaftTexture } from './textures';

/**
 * THE CHAMBER — a near-black architectural museum space built around the
 * sculpture. Layered walls, a portal frame and floor plates respond to the
 * Threshold scroll by shifting apart and revealing an illuminated depth.
 *
 * All light volumes are additive planes with procedural falloff masks: no
 * particle systems, no network HDRIs and no post-processing pass.
 */

const PORTAL_Z = -2.72;
const PILLAR_REST_X = 2.42;
const PILLAR_OPEN_SHIFT = 1.5;
const FLOOR_PLATE_REST_X = 3.35;
const FLOOR_PLATE_OPEN_SHIFT = 0.92;
const WALL_REST_X = 6.5;
const WALL_SHIFT = 0.6;

type EnvironmentProps = {
  timeline: TimelineHandle;
};

export function EngineEnvironment({ timeline }: EnvironmentProps) {
  const portalLeft = useRef<THREE.Group>(null);
  const portalRight = useRef<THREE.Group>(null);
  const floorLeft = useRef<THREE.Group>(null);
  const floorRight = useRef<THREE.Group>(null);
  const wallLeft = useRef<THREE.Group>(null);
  const wallRight = useRef<THREE.Group>(null);
  const lintelRef = useRef<THREE.Mesh>(null);
  const thresholdRef = useRef<THREE.Mesh>(null);
  const slotRef = useRef<THREE.Mesh>(null);

  const fx = useMemo(() => {
    const glow = createRadialGlowTexture();
    const shaft = createShaftTexture();
    const additive = (options: THREE.MeshBasicMaterialParameters) =>
      new THREE.MeshBasicMaterial({
        transparent: true,
        depthWrite: false,
        fog: false,
        opacity: 0,
        ...options,
      });

    const mats = {
      slit: additive({ color: new THREE.Color('#D6C6A3') }),
      trim: additive({ color: new THREE.Color('#EADFC9') }),
      slot: additive({ color: new THREE.Color('#F5EFE1'), toneMapped: false }),
      horizon: additive({
        map: glow,
        color: new THREE.Color('#3AAFC0'),
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
      keyShaft: additive({
        map: shaft,
        color: new THREE.Color('#EFE0C0'),
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        toneMapped: false,
      }),
      coreShaft: additive({
        map: shaft,
        color: new THREE.Color('#2FD9BC'),
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        toneMapped: false,
      }),
      iceShaft: additive({
        map: shaft,
        color: new THREE.Color('#82DDF0'),
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        toneMapped: false,
      }),
      ring: additive({ color: new THREE.Color('#62E0C6'), toneMapped: false }),
      strips: additive({
        color: new THREE.Color('#36D9BD'),
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
      stripsIce: additive({
        color: new THREE.Color('#82DDF0'),
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
      floorGlow: additive({
        map: glow,
        color: new THREE.Color('#20B89A'),
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
      floorChampagne: additive({
        map: glow,
        color: new THREE.Color('#D6C6A3'),
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
      violetPool: additive({
        map: glow,
        color: new THREE.Color('#6250A6'),
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
      rosePool: additive({
        map: glow,
        color: new THREE.Color('#B96D91'),
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    };

    return { textures: { glow, shaft }, mats };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(fx.textures).forEach((texture) => texture.dispose());
      Object.values(fx.mats).forEach((material) => material.dispose());
    };
  }, [fx]);

  useFrame(() => {
    const state = computeEngineState(timeline.time, timeline.scroll);
    const t = timeline.time;
    const open = state.portalOpen;
    const { mats } = fx;

    const breath = 0.5 + 0.5 * Math.sin(t * 0.6);
    const roseBreath = 0.5 + 0.5 * Math.sin(t * 0.6 + 1.2);

    // Architectural frame parts apart to create the opening to the site.
    if (portalLeft.current) portalLeft.current.position.x = -(PILLAR_REST_X + PILLAR_OPEN_SHIFT * open);
    if (portalRight.current) portalRight.current.position.x = PILLAR_REST_X + PILLAR_OPEN_SHIFT * open;
    if (floorLeft.current) floorLeft.current.position.x = -(FLOOR_PLATE_REST_X + FLOOR_PLATE_OPEN_SHIFT * open);
    if (floorRight.current) floorRight.current.position.x = FLOOR_PLATE_REST_X + FLOOR_PLATE_OPEN_SHIFT * open;
    if (wallLeft.current) wallLeft.current.position.x = -(WALL_REST_X + WALL_SHIFT * state.wallShift);
    if (wallRight.current) wallRight.current.position.x = WALL_REST_X + WALL_SHIFT * state.wallShift;
    if (lintelRef.current) lintelRef.current.scale.x = 1 + 0.42 * open;
    if (thresholdRef.current) thresholdRef.current.scale.x = 1 + 0.45 * open;
    if (slotRef.current) slotRef.current.scale.x = 1 + 0.3 * open;

    // Material + atmosphere response.
    mats.slit.opacity = 0.34 * state.backdrop * (0.86 + 0.14 * breath);
    mats.trim.opacity = clamp01(0.42 * state.backdrop + 0.08 * open);
    mats.slot.opacity = clamp01(0.82 * state.backdrop + 0.1 * state.pulse);
    mats.horizon.opacity = clamp01(0.03 + 0.1 * state.backdrop + 0.26 * open + 0.08 * state.ignition) * 0.9;

    mats.keyShaft.opacity = 0.16 * state.shaftOpacity + 0.04 * state.pulse + 0.03 * open;
    mats.coreShaft.opacity = 0.06 * state.awakening + 0.1 * state.ignition + 0.05 * state.material + 0.07 * state.scroll;
    mats.iceShaft.opacity = 0.12 * state.material + 0.03 * state.scroll;

    mats.ring.opacity = clamp01(0.05 + 0.66 * state.floorLine + 0.07 * breath * state.idleRamp);
    mats.strips.opacity = clamp01(0.04 + 0.34 * state.floorLine + 0.05 * open);
    mats.stripsIce.opacity = clamp01(0.03 + 0.2 * state.floorLine + 0.04 * open);
    mats.floorGlow.opacity = 0.08 + 0.2 * state.floorLine + 0.05 * state.scroll;
    mats.floorChampagne.opacity = 0.04 + 0.12 * state.material + 0.04 * state.scroll;
    mats.violetPool.opacity = 0.18 * state.material * (0.9 + 0.1 * breath);
    mats.rosePool.opacity = 0.14 * state.material * (0.9 + 0.1 * roseBreath);
  });

  const { mats } = fx;

  return (
    <group>
      {/* ── Ground ─────────────────────────────────────────────────────── */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.92, -4]}>
        <planeGeometry args={[84, 84]} />
        <meshStandardMaterial color="#0A0F10" metalness={0.86} roughness={0.34} envMapIntensity={0.55} />
      </mesh>

      {/* Soft floor reflections: emerald emanation, champagne key bounce,
          violet and muted-rose spills at the chamber's edges. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.904, 0.2]} material={mats.floorGlow} renderOrder={1}>
        <planeGeometry args={[13, 10]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.4, -2.902, -0.4]} material={mats.floorChampagne} renderOrder={1}>
        <planeGeometry args={[8, 8]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-4.6, -2.896, -1.4]} material={mats.violetPool} renderOrder={1}>
        <planeGeometry args={[4.8, 5.8]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[4.6, -2.895, -1.0]} material={mats.rosePool} renderOrder={1}>
        <planeGeometry args={[4.2, 5.2]} />
      </mesh>

      {/* Floor light path — thin guide strips leading from the visitor to the dais. */}
      <mesh position={[0.42, -2.9, 2.3]} material={mats.strips} renderOrder={2}>
        <boxGeometry args={[0.026, 0.006, 7.6]} />
      </mesh>
      <mesh position={[-0.42, -2.9, 2.3]} material={mats.strips} renderOrder={2}>
        <boxGeometry args={[0.026, 0.006, 7.6]} />
      </mesh>
      <mesh position={[0.78, -2.9, 2.1]} material={mats.stripsIce} renderOrder={2}>
        <boxGeometry args={[0.016, 0.006, 6.6]} />
      </mesh>
      <mesh position={[-0.78, -2.9, 2.1]} material={mats.stripsIce} renderOrder={2}>
        <boxGeometry args={[0.016, 0.006, 6.6]} />
      </mesh>

      {/* Sliding floor plates frame the luminous centre channel. */}
      <group ref={floorLeft} position={[-FLOOR_PLATE_REST_X, -2.84, -1.8]}>
        <mesh>
          <boxGeometry args={[4.8, 0.16, 7.8]} />
          <meshStandardMaterial color="#0E1415" metalness={0.88} roughness={0.32} envMapIntensity={0.72} />
        </mesh>
        <mesh position={[2.28, 0.084, 0]} material={mats.stripsIce}>
          <boxGeometry args={[0.018, 0.004, 7.4]} />
        </mesh>
      </group>
      <group ref={floorRight} position={[FLOOR_PLATE_REST_X, -2.84, -1.8]}>
        <mesh>
          <boxGeometry args={[4.8, 0.16, 7.8]} />
          <meshStandardMaterial color="#0E1415" metalness={0.88} roughness={0.32} envMapIntensity={0.72} />
        </mesh>
        <mesh position={[-2.28, 0.084, 0]} material={mats.stripsIce}>
          <boxGeometry args={[0.018, 0.004, 7.4]} />
        </mesh>
      </group>

      {/* Plinth dais with a fine emerald perimeter line. */}
      <mesh position={[0, -2.8, 0]}>
        <cylinderGeometry args={[1.98, 2.14, 0.24, 72]} />
        <meshStandardMaterial color="#141B1C" metalness={0.9} roughness={0.32} envMapIntensity={0.9} />
      </mesh>
      <mesh position={[0, -2.679, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.ring} renderOrder={2}>
        <ringGeometry args={[1.56, 1.63, 96]} />
      </mesh>
      <mesh position={[0, -2.682, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.76, 1.775, 96]} />
        <meshBasicMaterial color="#D6C6A3" transparent opacity={0.24} depthWrite={false} toneMapped={false} />
      </mesh>

      {/* ── Back walls & distant layers ─────────────────────────────────── */}
      <group ref={wallLeft} position={[-WALL_REST_X, 1.2, -5.2]}>
        <mesh>
          <boxGeometry args={[4.6, 9.8, 0.42]} />
          <meshStandardMaterial color="#0D1314" metalness={0.3} roughness={0.78} envMapIntensity={0.5} />
        </mesh>
        <mesh position={[1.25, 0.3, 0.225]} material={mats.slit}>
          <boxGeometry args={[0.03, 5.4, 0.02]} />
        </mesh>
        <mesh position={[-0.35, 0.1, 0.235]} material={mats.trim}>
          <boxGeometry args={[0.02, 6.2, 0.03]} />
        </mesh>
        <mesh position={[-1.62, 0.1, 0.3]}>
          <boxGeometry args={[0.42, 7.2, 0.2]} />
          <meshStandardMaterial color="#101718" metalness={0.6} roughness={0.45} envMapIntensity={0.6} />
        </mesh>
        <mesh position={[2.1, 0, -4.2]}>
          <boxGeometry args={[1.2, 13, 0.6]} />
          <meshStandardMaterial color="#0B1112" metalness={0.2} roughness={0.86} />
        </mesh>
      </group>
      <group ref={wallRight} position={[WALL_REST_X, 1.2, -5.2]}>
        <mesh>
          <boxGeometry args={[4.6, 9.8, 0.42]} />
          <meshStandardMaterial color="#0D1314" metalness={0.3} roughness={0.78} envMapIntensity={0.5} />
        </mesh>
        <mesh position={[-1.25, 0.3, 0.225]} material={mats.slit}>
          <boxGeometry args={[0.03, 5.4, 0.02]} />
        </mesh>
        <mesh position={[0.35, 0.1, 0.235]} material={mats.trim}>
          <boxGeometry args={[0.02, 6.2, 0.03]} />
        </mesh>
        <mesh position={[1.62, 0.1, 0.3]}>
          <boxGeometry args={[0.42, 7.2, 0.2]} />
          <meshStandardMaterial color="#101718" metalness={0.6} roughness={0.45} envMapIntensity={0.6} />
        </mesh>
        <mesh position={[-2.1, 0, -4.2]}>
          <boxGeometry args={[1.2, 13, 0.6]} />
          <meshStandardMaterial color="#0B1112" metalness={0.2} roughness={0.86} />
        </mesh>
      </group>

      {/* Deep horizon glow revealed between the walls as the portal opens. */}
      <mesh position={[0, 0.8, -7.9]} scale={[5.8, 9.6, 1]} material={mats.horizon} renderOrder={0}>
        <planeGeometry args={[1, 1]} />
      </mesh>

      {/* ── Portal frame (pillars + lintel + threshold) ─────────────────── */}
      <group ref={portalLeft} position={[-PILLAR_REST_X, 0, PORTAL_Z]}>
        <mesh position={[0, 0.36, 0]}>
          <boxGeometry args={[0.5, 6.44, 0.86]} />
          <meshStandardMaterial color="#182021" metalness={0.84} roughness={0.34} envMapIntensity={0.9} />
        </mesh>
        <mesh position={[0.262, 0.1, 0.3]} material={mats.trim} renderOrder={2}>
          <boxGeometry args={[0.016, 5.4, 0.03]} />
        </mesh>
        <mesh position={[0.262, 0.1, -0.28]} material={mats.slit} renderOrder={2}>
          <boxGeometry args={[0.014, 5.2, 0.02]} />
        </mesh>
      </group>
      <group ref={portalRight} position={[PILLAR_REST_X, 0, PORTAL_Z]}>
        <mesh position={[0, 0.36, 0]}>
          <boxGeometry args={[0.5, 6.44, 0.86]} />
          <meshStandardMaterial color="#182021" metalness={0.84} roughness={0.34} envMapIntensity={0.9} />
        </mesh>
        <mesh position={[-0.262, 0.1, 0.3]} material={mats.trim} renderOrder={2}>
          <boxGeometry args={[0.016, 5.4, 0.03]} />
        </mesh>
        <mesh position={[-0.262, 0.1, -0.28]} material={mats.slit} renderOrder={2}>
          <boxGeometry args={[0.014, 5.2, 0.02]} />
        </mesh>
      </group>

      <mesh ref={lintelRef} position={[0, 3.66, PORTAL_Z]}>
        <boxGeometry args={[7.1, 0.24, 0.72]} />
        <meshStandardMaterial color="#161E1F" metalness={0.86} roughness={0.32} envMapIntensity={0.85} />
      </mesh>
      <mesh ref={thresholdRef} position={[0, -2.75, -2.45]}>
        <boxGeometry args={[7.2, 0.26, 0.56]} />
        <meshStandardMaterial color="#12191A" metalness={0.86} roughness={0.32} envMapIntensity={0.8} />
      </mesh>

      {/* Overhead light slot — warm champagne field grazing the chamber. */}
      <mesh ref={slotRef} position={[0, 3.52, -2.38]} material={mats.slot} renderOrder={2}>
        <boxGeometry args={[4.8, 0.045, 0.16]} />
      </mesh>

      {/* ── Volumetric light planes ─────────────────────────────────────── */}
      <mesh position={[0.55, 0.45, -1.65]} rotation={[0.02, 0.0, 0.17]} material={mats.keyShaft} renderOrder={1}>
        <planeGeometry args={[4.8, 6.7]} />
      </mesh>
      <mesh position={[-0.08, -1.35, -0.6]} rotation={[0, 0, -0.04]} material={mats.coreShaft} renderOrder={1}>
        <planeGeometry args={[2.0, 3.3]} />
      </mesh>
      <mesh position={[-3.15, 0.4, -2.15]} rotation={[0, 0.22, -0.28]} material={mats.iceShaft} renderOrder={1}>
        <planeGeometry args={[1.6, 6.8]} />
      </mesh>
    </group>
  );
}
