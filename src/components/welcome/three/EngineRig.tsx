'use client';

import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { SCULPTURE_WORLD, computeEngineState, type TimelineHandle } from '../timeline';
import type { EngineLightRefs } from './EngineLighting';

/**
 * Camera, exposure and light choreography.
 *
 * The sculpture is framed responsively: whichever of height or width is the
 * tighter constraint decides the camera distance, and the camera aims below the
 * sculpture so its visual centre lands in the dedicated upper composition zone
 * (leaving the lower third clear for the typography). Scroll pushes the camera
 * forward through the opening portal; autonomous idle drift is barely
 * perceptible. All of it is derived from the shared timeline — no pointer.
 */

const FOV = 30;
const HALF_TAN = Math.tan(THREE.MathUtils.degToRad(FOV / 2));

const FRAMING = {
  desktop: { center: 0.385, height: 0.47, width: 0.48 },
  tablet: { center: 0.37, height: 0.43, width: 0.62 },
  mobile: { center: 0.35, height: 0.39, width: 0.76 },
} as const;

type RigProps = {
  timeline: TimelineHandle;
  lightRefs: EngineLightRefs;
  onReady?: () => void;
};

export function EngineRig({ timeline, lightRefs, onReady }: RigProps) {
  const { camera, scene, gl, size } = useThree();
  const readyRef = useRef(false);

  useFrame(() => {
    const state = computeEngineState(timeline.time, timeline.scroll);
    const width = Math.max(1, size.width);
    const height = Math.max(1, size.height);
    const aspect = width / height;

    const framing =
      width < 640 ? FRAMING.mobile : width < 1024 ? FRAMING.tablet : FRAMING.desktop;

    // Fit the sculpture inside its composition zone for any viewport.
    const distanceForHeight = SCULPTURE_WORLD.height / framing.height / (2 * HALF_TAN);
    const distanceForWidth = SCULPTURE_WORLD.width / framing.width / (2 * HALF_TAN * aspect);
    const baseDistance = THREE.MathUtils.clamp(
      Math.max(distanceForHeight, distanceForWidth),
      8.5,
      32,
    );
    const distance = baseDistance * state.cameraZoom;
    const visibleHeight = 2 * distance * HALF_TAN;
    const targetY = visibleHeight * (framing.center - 0.5);

    const perspective = camera as THREE.PerspectiveCamera;
    if (perspective.isPerspectiveCamera && perspective.fov !== FOV) {
      perspective.fov = FOV;
      perspective.updateProjectionMatrix();
    }
    camera.position.set(state.cameraDriftX, targetY, distance);
    camera.lookAt(state.cameraDriftX * 0.22, targetY - 0.1 * state.scroll, 0);

    // Atmosphere & material revelation.
    scene.environmentIntensity = state.envIntensity;
    scene.environmentRotation.y = state.envRotationY;
    gl.toneMappingExposure = state.exposure;

    if (lightRefs.hemi.current) lightRefs.hemi.current.intensity = state.ambient;
    if (lightRefs.key.current) lightRefs.key.current.intensity = state.keyLight;
    if (lightRefs.rim.current) lightRefs.rim.current.intensity = state.rimLight;
    if (lightRefs.violet.current) lightRefs.violet.current.intensity = state.violetLight;
    if (lightRefs.rose.current) lightRefs.rose.current.intensity = state.roseLight;

    if (!readyRef.current) {
      readyRef.current = true;
      onReady?.();
    }
  });

  return null;
}
