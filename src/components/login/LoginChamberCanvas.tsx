'use client';

import { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import * as THREE from 'three';
import { LoginChamberScene } from './LoginChamberScene';
import styles from './LoginChamberCanvas.module.css';

type LoginChamberCanvasProps = {
  onReady: () => void;
  onFailure: () => void;
};

/**
 * WebGL host for the Secure Access chamber.
 *
 * The renderer is deliberately capped below native DPR on high-density
 * screens. It uses a procedural environment map and no external HDRIs or
 * textures, and drops to DPR 1 if the device reports performance pressure.
 */
export function LoginChamberCanvas({ onReady, onFailure }: LoginChamberCanvasProps) {
  const [dpr, setDpr] = useState(() => {
    if (typeof window === 'undefined') return 1;
    return Math.min(1.6, Math.max(1, window.devicePixelRatio || 1));
  });

  return (
    <Canvas
      className={styles.canvas}
      dpr={dpr}
      frameloop="always"
      camera={{ fov: 32, near: 0.1, far: 60, position: [0.26, 0.38, 8.6] }}
      gl={{
        antialias: true,
        alpha: false,
        stencil: false,
        powerPreference: 'high-performance',
      }}
      onCreated={({ gl }) => {
        gl.outputColorSpace = THREE.SRGBColorSpace;
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 0.94;
        gl.setClearColor('#050808', 1);
        gl.domElement.addEventListener(
          'webglcontextlost',
          (event) => {
            event.preventDefault();
            onFailure();
          },
          false,
        );
      }}
    >
      <LoginChamberScene onReady={onReady} />
      <PerformanceMonitor onDecline={() => setDpr(1)} />
    </Canvas>
  );
}
