import * as THREE from 'three';

/**
 * Procedural, offline textures for the Origin Engine. Nothing is fetched from
 * the network: brushed alloy, soft light falloffs and volumetric beam masks are
 * painted to small canvases once and reused. Every texture is deterministic.
 */

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas is unavailable');
  return [canvas, ctx];
}

/**
 * Brushed-metal roughness map. Mid-grey base with fine vertical streaks;
 * used as `roughnessMap` so material roughness is multiplied by this value.
 */
export function createBrushedRoughnessTexture(): THREE.CanvasTexture {
  const width = 256;
  const height = 512;
  const [canvas, ctx] = makeCanvas(width, height);
  const rand = mulberry32(0x51a7e);

  ctx.fillStyle = '#9c9c9c';
  ctx.fillRect(0, 0, width, height);

  // Long, hairline streaks along the blade direction (canvas Y → UV v).
  for (let i = 0; i < 1700; i += 1) {
    const x = rand() * width;
    const w = 0.4 + rand() * 1.5;
    const y = rand() * height;
    const len = 80 + rand() * 420;
    const light = rand() > 0.48;
    const shade = light ? 255 : 18;
    ctx.globalAlpha = 0.03 + rand() * 0.075;
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(x, y, w, len);
    // Wrap the tail so the tile is seamless vertically.
    if (y + len > height) ctx.fillRect(x, y - height, w, len);
  }

  // Very soft tonal bands across the width: uneven hand-finished brushing.
  ctx.globalAlpha = 1;
  for (let band = 0; band < 9; band += 1) {
    const x = (band / 9) * width + rand() * 18;
    const w = 10 + rand() * 28;
    const gradient = ctx.createLinearGradient(x, 0, x + w, 0);
    const tint = rand() > 0.5 ? 255 : 0;
    gradient.addColorStop(0, `rgba(${tint},${tint},${tint},0)`);
    gradient.addColorStop(0.5, `rgba(${tint},${tint},${tint},${0.035 + rand() * 0.03})`);
    gradient.addColorStop(1, `rgba(${tint},${tint},${tint},0)`);
    ctx.fillStyle = gradient;
    ctx.fillRect(x, 0, w, height);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1.35, 0.5);
  texture.colorSpace = THREE.NoColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/** Soft white radial falloff for glows, floor pools and halos (tint via material). */
export function createRadialGlowTexture(stops?: ReadonlyArray<readonly [number, number]>): THREE.CanvasTexture {
  const size = 128;
  const [canvas, ctx] = makeCanvas(size, size);
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  const ramp = stops ?? [
    [0, 0.95],
    [0.16, 0.58],
    [0.38, 0.24],
    [0.68, 0.075],
    [1, 0],
  ];
  for (const [offset, alpha] of ramp) {
    gradient.addColorStop(offset, `rgba(255,255,255,${alpha})`);
  }
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.NoColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Volumetric beam mask: bright at the top (source), dissipating downward and
 * softly feathered at both sides. White so material colour tints the shaft.
 */
export function createShaftTexture(): THREE.CanvasTexture {
  const width = 128;
  const height = 256;
  const [canvas, ctx] = makeCanvas(width, height);
  const image = ctx.createImageData(width, height);
  for (let y = 0; y < height; y += 1) {
    const v = y / (height - 1);
    // Beam widens as it falls and fades with distance from the slot.
    const halfWidth = 0.15 + 0.27 * v;
    const falloff = Math.pow(1 - v, 1.15) * Math.min(1, v * 18);
    for (let x = 0; x < width; x += 1) {
      const u = x / (width - 1);
      const across = Math.exp(-Math.pow((u - 0.5) / halfWidth, 2) * 2.4);
      const alpha = Math.max(0, Math.min(1, across * falloff));
      const index = (y * width + x) * 4;
      image.data[index] = 255;
      image.data[index + 1] = 255;
      image.data[index + 2] = 255;
      image.data[index + 3] = Math.round(alpha * 255);
    }
  }
  ctx.putImageData(image, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.NoColorSpace;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.needsUpdate = true;
  return texture;
}
