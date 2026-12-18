'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  ENGINE_BLADE_LEFT,
  ENGINE_BLADE_RIGHT,
  type MarkPoint,
} from '@/components/brand/engineMark';
import { SCULPTURE_WORLD, clamp01, computeEngineState, type TimelineHandle } from '../timeline';
import {
  createBrushedRoughnessTexture,
  createRadialGlowTexture,
} from './textures';

/**
 * THE ENGINE SCULPTURE — two precision-extruded alloy blades that interlock
 * into a V around a faceted emerald core.
 *
 * Left blade  : brushed champagne alloy, polished bevel facing the channel.
 * Right blade : smoked graphite alloy, polished icy-steel bevel.
 * Core        : a slim faceted emerald lozenge suspended in the negative-space
 *               channel, with an energy rail above and below it.
 *
 * Every transform is read from the shared timeline; there is no pointer input,
 * no orbiting decoration and no continuous spin.
 */

const SCALE = SCULPTURE_WORLD.scale;
const VISUAL_OFFSET_Y = SCULPTURE_WORLD.visualOffsetY;
const LEFT_Z = 0.11;
const RIGHT_Z = -0.11;

const EXTRUDE = {
  depth: 0.22,
  bevelEnabled: true,
  bevelThickness: 0.06,
  bevelSize: 0.055,
  bevelSegments: 3,
  steps: 1,
  curveSegments: 1,
} satisfies THREE.ExtrudeGeometryOptions;

const CORE_HALF = {
  x: (34.2 - 29.8) / 20,
  y: (39.4 - 24.6) / 20,
  z: 0.24,
} as const;

const GRID = 10;

function markToLocal([x, y]: MarkPoint): [number, number] {
  return [(x - 32) / GRID, (32 - y) / GRID];
}

function shapeFromMark(points: readonly MarkPoint[]): THREE.Shape {
  const shape = new THREE.Shape();
  points.forEach((point, index) => {
    const [x, y] = markToLocal(point);
    if (index === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  });
  shape.closePath();
  return shape;
}

type SculptureProps = {
  timeline: TimelineHandle;
  /** Reports the first rendered frame so the poster can cross-fade out. */
  onReady?: () => void;
};

export function EngineSculpture({ timeline, onReady }: SculptureProps) {
  const rootRef = useRef<THREE.Group>(null);
  const leftRef = useRef<THREE.Group>(null);
  const rightRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  const channelRef = useRef<THREE.Mesh>(null);
  const pulseRef = useRef<THREE.Mesh>(null);
  const coreLightRef = useRef<THREE.PointLight>(null);
  const signaledRef = useRef(false);

  const parts = useMemo(() => {
    const brushed = createBrushedRoughnessTexture();
    const glow = createRadialGlowTexture();

    const shapes = {
      left: shapeFromMark(ENGINE_BLADE_LEFT),
      right: shapeFromMark(ENGINE_BLADE_RIGHT),
    };
    const geometries = {
      left: centerExtrusion(new THREE.ExtrudeGeometry(shapes.left, EXTRUDE)),
      right: centerExtrusion(new THREE.ExtrudeGeometry(shapes.right, EXTRUDE)),
      groove: new THREE.BoxGeometry(1.31, 0.026, 0.012),
      lip: new THREE.BoxGeometry(1.25, 0.008, 0.014),
      core: new THREE.OctahedronGeometry(1, 0),
      glowPlane: new THREE.PlaneGeometry(1, 1),
      channelPlane: new THREE.PlaneGeometry(1, 1),
      pulsePlane: new THREE.PlaneGeometry(0.56, 1.0),
      railTop: new THREE.CylinderGeometry(0.018, 0.018, 1.06, 8),
      railBottom: new THREE.CylinderGeometry(0.018, 0.018, 0.54, 8),
      node: new THREE.SphereGeometry(0.028, 8, 8),
    };

    const materials = {
      // Brushed champagne alloy (left blade, front) — roughnessMap adds grain.
      champagneFace: new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#D9C8A5'),
        metalness: 1,
        roughness: 0.6,
        roughnessMap: brushed,
        clearcoat: 0.3,
        clearcoatRoughness: 0.36,
        envMapIntensity: 1.25,
      }),
      champagneEdge: new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#F8F1E0'),
        metalness: 1,
        roughness: 0.12,
        clearcoat: 0.45,
        clearcoatRoughness: 0.12,
        envMapIntensity: 1.55,
      }),
      // Smoked graphite alloy (right blade, behind) with a cooler polish.
      graphiteFace: new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#3D484A'),
        metalness: 0.95,
        roughness: 0.6,
        roughnessMap: brushed,
        clearcoat: 0.34,
        clearcoatRoughness: 0.26,
        envMapIntensity: 1.32,
      }),
      graphiteEdge: new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#A9C0C4'),
        metalness: 1,
        roughness: 0.14,
        clearcoat: 0.5,
        clearcoatRoughness: 0.12,
        envMapIntensity: 1.6,
      }),
      groove: new THREE.MeshStandardMaterial({
        color: new THREE.Color('#070B0C'),
        metalness: 0.75,
        roughness: 0.42,
      }),
      grooveLipLeft: new THREE.MeshStandardMaterial({
        color: new THREE.Color('#F1E5CC'),
        metalness: 1,
        roughness: 0.18,
        envMapIntensity: 1.4,
      }),
      grooveLipRight: new THREE.MeshStandardMaterial({
        color: new THREE.Color('#A9D6E0'),
        metalness: 1,
        roughness: 0.18,
        envMapIntensity: 1.4,
      }),
      core: new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#0E5147'),
        emissive: new THREE.Color('#20B89A'),
        emissiveIntensity: 0.12,
        metalness: 0.35,
        roughness: 0.16,
        clearcoat: 0.9,
        clearcoatRoughness: 0.08,
        envMapIntensity: 1.5,
        flatShading: true,
      }),
      rail: new THREE.MeshBasicMaterial({
        color: new THREE.Color('#7BF0DA'),
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
      channel: new THREE.MeshBasicMaterial({
        map: glow,
        color: new THREE.Color('#3BE0C1'),
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
        fog: false,
      }),
      coreGlow: new THREE.MeshBasicMaterial({
        map: glow,
        color: new THREE.Color('#40E2C4'),
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
        fog: false,
      }),
      pulse: new THREE.MeshBasicMaterial({
        map: glow,
        color: new THREE.Color('#C8FFF3'),
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
        fog: false,
      }),
    };

    return { textures: { brushed, glow }, geometries, materials };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(parts.geometries).forEach((geometry) => geometry.dispose());
      Object.values(parts.materials).forEach((material) => material.dispose());
      Object.values(parts.textures).forEach((texture) => texture.dispose());
    };
  }, [parts]);

  useFrame(() => {
    const state = computeEngineState(timeline.time, timeline.scroll);
    const t = timeline.time;
    const { materials } = parts;

    // Whole sculpture: suspended, slowly drifting, turning slightly on scroll.
    const root = rootRef.current;
    if (root) {
      root.position.set(0, VISUAL_OFFSET_Y + state.floatY, 0);
      root.rotation.set(state.pitch, state.yaw, 0);
      root.scale.setScalar(SCALE * state.scale);
    }

    // Left blade — travels in from the left / deeper on an engineered path.
    const left = leftRef.current;
    if (left) {
      const away = 1 - state.leftBlade;
      left.position.set(
        -away * 2.7 - state.bladeSplit,
        -away * 0.9,
        LEFT_Z - away * 4.2 + state.bladeSplit * 0.18,
      );
      left.rotation.set(
        away * 0.26,
        away * 0.62 - state.bladeSplit * 0.06,
        -away * 0.34 - state.bladeSplit * 0.025,
      );
      left.visible = state.leftBlade > 0.012;
    }

    // Right blade — travels in from the right / deeper, slipping behind.
    const right = rightRef.current;
    if (right) {
      const away = 1 - state.rightBlade;
      right.position.set(
        away * 2.9 + state.bladeSplit,
        away * 1.1,
        RIGHT_Z - away * 4.8 - state.bladeSplit * 0.12,
      );
      right.rotation.set(
        -away * 0.2,
        -away * 0.58 + state.bladeSplit * 0.05,
        away * 0.32 + state.bladeSplit * 0.025,
      );
      right.visible = state.rightBlade > 0.012;
    }

    // Emerald core lozenge.
    const core = coreRef.current;
    if (core) {
      core.scale.set(
        CORE_HALF.x * state.coreScale,
        CORE_HALF.y * state.coreScale,
        CORE_HALF.z * state.coreScale,
      );
      core.rotation.y = Math.sin(t * 0.28) * 0.35 * state.idleRamp + state.scroll * 0.65;
    }
    materials.core.emissiveIntensity = state.coreEmissive;

    // Soft halo suspended in the negative-space channel.
    const glow = glowRef.current;
    if (glow) {
      glow.scale.set(1.9 + 0.55 * state.coreGlow, 2.5 + 0.7 * state.coreGlow, 1);
    }
    materials.coreGlow.opacity = state.coreGlow * 0.5;

    // Energy seam along the channel.
    const channel = channelRef.current;
    if (channel) {
      channel.scale.set(0.82 + 0.2 * state.channelOpacity, 3.5, 1);
    }
    materials.channel.opacity = state.channelOpacity * 0.6;
    materials.rail.opacity = clamp01(state.channelOpacity) * 0.92;

    // Ignition pulse travelling up through the channel.
    const pulse = pulseRef.current;
    if (pulse) {
      pulse.position.y = state.pulseY;
      pulse.scale.setScalar(0.78 + 0.5 * state.pulse);
    }
    materials.pulse.opacity = state.pulse * 0.85;

    // Core light spills onto the polished inner bevels.
    if (coreLightRef.current) coreLightRef.current.intensity = state.coreLight;

    if (!signaledRef.current) {
      signaledRef.current = true;
      onReady?.();
    }
  });

  const { materials, geometries } = parts;

  return (
    <group ref={rootRef}>
      {/* Right blade group — behind, smoked graphite alloy. */}
      <group ref={rightRef} position={[0, 0, RIGHT_Z]}>
        <mesh geometry={geometries.right} material={[materials.graphiteFace, materials.graphiteEdge]} />
        <mesh
          geometry={geometries.groove}
          material={materials.groove}
          position={[1.495, 1.3, 0.173]}
        />
        <mesh
          geometry={geometries.lip}
          material={materials.grooveLipRight}
          position={[1.495, 1.278, 0.174]}
        />
      </group>

      {/* Left blade group — in front, brushed champagne alloy. */}
      <group ref={leftRef} position={[0, 0, LEFT_Z]}>
        <mesh geometry={geometries.left} material={[materials.champagneFace, materials.champagneEdge]} />
        <mesh
          geometry={geometries.groove}
          material={materials.groove}
          position={[-1.495, 1.3, 0.173]}
        />
        <mesh
          geometry={geometries.lip}
          material={materials.grooveLipLeft}
          position={[-1.495, 1.278, 0.174]}
        />
      </group>

      {/* Negative-space channel light seam, halo and moving pulse. */}
      <mesh
        ref={channelRef}
        geometry={geometries.channelPlane}
        material={materials.channel}
        position={[0, 0.32, -0.03]}
      />
      <mesh
        ref={glowRef}
        geometry={geometries.glowPlane}
        material={materials.coreGlow}
        position={[0, 0.02, -0.025]}
      />
      <mesh
        ref={pulseRef}
        geometry={geometries.pulsePlane}
        material={materials.pulse}
        position={[0, -1.2, -0.018]}
      />

      {/* Energy rail above and below the core. */}
      <mesh
        geometry={geometries.railTop}
        material={materials.rail}
        position={[0, 1.41, -0.022]}
      />
      <mesh
        geometry={geometries.railBottom}
        material={materials.rail}
        position={[0, -1.15, -0.022]}
      />
      <mesh
        geometry={geometries.node}
        material={materials.rail}
        position={[0, 1.94, -0.022]}
      />
      <mesh
        geometry={geometries.node}
        material={materials.rail}
        position={[0, -1.42, -0.022]}
        scale={0.8}
      />

      {/* Faceted emerald core. */}
      <mesh
        ref={coreRef}
        geometry={geometries.core}
        material={materials.core}
        position={[0, 0, 0.04]}
      />

      {/* Emerald point light inside the channel. */}
      <pointLight
        ref={coreLightRef}
        position={[0, 0, 0.34]}
        color="#3BE0C2"
        intensity={0}
        distance={5.5}
        decay={2}
      />
    </group>
  );
}

/** Centre the extrusion depth around local z = 0. */
function centerExtrusion(geometry: THREE.ExtrudeGeometry): THREE.ExtrudeGeometry {
  geometry.translate(0, 0, -EXTRUDE.depth / 2);
  return geometry;
}
