import * as THREE from 'three';

/**
 * Procedural, offline textures for the Secure Access chamber.
 *
 * Nothing is fetched from the network: brushed-metal grain, soft emanation
 * masks and atmospheric shafts are painted once into small canvases and reused.
 * Every texture is deterministic, so the chamber renders identically on every
 * visit and never introduces a hydration mismatch.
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

/** Fine vertical grain for brushed titanium and champagne alloy. */
export function createChamberBrushedTexture(): THREE.CanvasTexture {
  const width = 256;
  const height = 512;
  const [canvas, ctx] = makeCanvas(width, height);
  const rand = mulberry32(0x7a11ce);

  ctx.fillStyle = '#a2a2a2';
  ctx.fillRect(0, 0, width, height);

  for (let i = 0; i < 1500; i += 1) {
    const x = rand() * width;
    const w = 0.35 + rand() * 1.25;
    const y = rand() * height;
    const len = 90 + rand() * 380;
    const shade = rand() > 0.5 ? 255 : 16;
    ctx.globalAlpha = 0.025 + rand() * 0.07;
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(x, y, w, len);
    if (y + len > height) ctx.fillRect(x, y - height, w, len);
  }

  ctx.globalAlpha = 1;
  for (let band = 0; band < 7; band += 1) {
    const x = (band / 7) * width + rand() * 16;
    const w = 12 + rand() * 30;
    const gradient = ctx.createLinearGradient(x, 0, x + w, 0);
    const tint = rand() > 0.5 ? 255 : 0;
    gradient.addColorStop(0, `rgba(${tint},${tint},${tint},0)`);
    gradient.addColorStop(0.5, `rgba(${tint},${tint},${tint},${0.03 + rand() * 0.025})`);
    gradient.addColorStop(1, `rgba(${tint},${tint},${tint},0)`);
    ctx.fillStyle = gradient;
    ctx.fillRect(x, 0, w, height);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1.1, 0.55);
  texture.colorSpace = THREE.NoColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/** Soft radial falloff used for the core halo and floor pools. */
export function createChamberGlowTexture(): THREE.CanvasTexture {
  const size = 128;
  const [canvas, ctx] = makeCanvas(size, size);
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  const stops: ReadonlyArray<readonly [number, number]> = [
    [0, 0.92],
    [0.16, 0.5],
    [0.38, 0.18],
    [0.68, 0.055],
    [1, 0],
  ];
  for (const [offset, alpha] of stops) {
    gradient.addColorStop(offset, `rgba(255,255,255,${alpha})`);
  }
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.NoColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/** Feathered volumetric shaft mask: bright at the source, dissolving downward. */
export function createChamberShaftTexture(): THREE.CanvasTexture {
  const width = 128;
  const height = 256;
  const [canvas, ctx] = makeCanvas(width, height);
  const image = ctx.createImageData(width, height);
  for (let y = 0; y < height; y += 1) {
    const v = y / (height - 1);
    const halfWidth = 0.14 + 0.25 * v;
    const falloff = Math.pow(1 - v, 1.1) * Math.min(1, v * 16);
    for (let x = 0; x < width; x += 1) {
      const u = x / (width - 1);
      const across = Math.exp(-Math.pow((u - 0.5) / halfWidth, 2) * 2.5);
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
