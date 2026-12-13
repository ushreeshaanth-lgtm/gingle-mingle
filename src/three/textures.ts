import * as THREE from 'three';

/**
 * Generates a soft circular radial sprite texture on an offscreen 2D canvas.
 * Used for snow particles, golden sparkles, and the globe's warm outer aura.
 */
export function createRadialGlowTexture(
  size: number,
  stops: Array<[number, string]>,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const half = size / 2;
    const gradient = ctx.createRadialGradient(half, half, 0, half, half, half);
    for (const [offset, color] of stops) {
      gradient.addColorStop(offset, color);
    }
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates a 4-point star sparkle sprite texture for cursor/sleigh trails.
 */
export function createSparkleTexture(size = 64): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const half = size / 2;
    const glow = ctx.createRadialGradient(half, half, 0, half, half, half);
    glow.addColorStop(0, 'rgba(255, 250, 224, 1)');
    glow.addColorStop(0.25, 'rgba(242, 193, 78, 0.9)');
    glow.addColorStop(0.6, 'rgba(242, 193, 78, 0.25)');
    glow.addColorStop(1, 'rgba(242, 193, 78, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, size, size);

    // Subtle crisp 4-point cross flare
    ctx.save();
    ctx.translate(half, half);
    ctx.fillStyle = 'rgba(255, 252, 238, 0.85)';
    for (let i = 0; i < 2; i++) {
      ctx.beginPath();
      ctx.ellipse(0, 0, half * 0.72, half * 0.06, (i * Math.PI) / 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}
