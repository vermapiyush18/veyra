'use client';

import type { RefObject } from 'react';
import * as THREE from 'three';

/**
 * The studio's direct light rig. The environment map supplies the broad
 * reflections; these lights articulate the blades and carry the five-colour
 * palette: champagne key, icy-blue rim, deep violet and muted rose fills.
 * The emerald core lives inside EngineSculpture so its point light travels
 * with the sculpture.
 */
export type EngineLightRefs = {
  key: RefObject<THREE.DirectionalLight | null>;
  rim: RefObject<THREE.DirectionalLight | null>;
  violet: RefObject<THREE.DirectionalLight | null>;
  rose: RefObject<THREE.DirectionalLight | null>;
  hemi: RefObject<THREE.HemisphereLight | null>;
};

export function EngineLighting({ refs }: { refs: EngineLightRefs }) {
  return (
    <>
      <hemisphereLight ref={refs.hemi} args={['#B7D3D0', '#070A0A', 0.04]} />
      {/* Champagne key — upper right front. */}
      <directionalLight ref={refs.key} position={[4.3, 5.4, 6.2]} color="#F3E7CF" intensity={0.2} />
      {/* Icy-blue rim — behind left, catches the polished graphite edge. */}
      <directionalLight ref={refs.rim} position={[-5.4, 2.4, -3.8]} color="#82DDF0" intensity={0.12} />
      {/* Deep violet gel — low left. */}
      <directionalLight ref={refs.violet} position={[-4.2, 0.8, 3.2]} color="#7A64C4" intensity={0} />
      {/* Muted rose bounce — low right. */}
      <directionalLight ref={refs.rose} position={[4.6, -2.0, 3.0]} color="#B96D91" intensity={0} />
    </>
  );
}
