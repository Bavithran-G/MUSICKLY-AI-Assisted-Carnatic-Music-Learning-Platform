/**
 * Procedural canvas textures for the 3D Virtual Sitar Piano.
 * Zero external image dependencies — works completely offline.
 */

import * as THREE from 'three';

/**
 * Brushed dark gunmetal texture pair (albedo + roughness + bump)
 * for realistic anisotropic metallic chassis sheen.
 */
export function createBrushedMetalTextures() {
  const width = 512;
  const height = 512;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  const cCtx = colorCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = width;
  roughCanvas.height = height;
  const rCtx = roughCanvas.getContext('2d');

  cCtx.fillStyle = '#252931';
  cCtx.fillRect(0, 0, width, height);

  rCtx.fillStyle = 'rgb(74, 74, 74)';
  rCtx.fillRect(0, 0, width, height);

  // Subtle horizontal brushed streaks
  for (let y = 0; y < height; y += 1) {
    const streak = (Math.sin(y * 0.37) * 0.5 + 0.5) * 0.6 + Math.random() * 0.4;
    const tone = Math.round(30 + streak * 24);
    const alpha = 0.08 + Math.random() * 0.14;
    cCtx.fillStyle = `rgba(${tone + 10}, ${tone + 14}, ${tone + 20}, ${alpha})`;
    cCtx.fillRect(0, y, width, 1);

    const rVal = Math.round(52 + streak * 44 + (Math.random() - 0.5) * 16);
    rCtx.fillStyle = `rgba(${rVal}, ${rVal}, ${rVal}, 0.25)`;
    rCtx.fillRect(0, y, width, 1);
  }

  // Fine longitudinal micro-scratches
  for (let i = 0; i < 1400; i += 1) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    const len = 30 + Math.random() * 140;
    const bright = Math.random() > 0.5;
    cCtx.fillStyle = bright ? 'rgba(130, 140, 156, 0.045)' : 'rgba(8, 10, 14, 0.06)';
    cCtx.fillRect(x, y, len, 1);
  }

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.wrapS = THREE.RepeatWrapping;
  colorMap.wrapT = THREE.RepeatWrapping;
  colorMap.repeat.set(2, 2);

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(2, 2);

  return { colorMap, roughnessMap };
}

/**
 * Illuminated circular octave chevron button texture (< or >).
 */
export function createOctaveButtonTexture(direction = 'prev') {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;

  ctx.clearRect(0, 0, size, size);

  // Dark metallic concave button base
  const baseGrad = ctx.createRadialGradient(cx, cy * 0.85, size * 0.04, cx, cy, size * 0.48);
  baseGrad.addColorStop(0, '#2a2c32');
  baseGrad.addColorStop(0.58, '#17191e');
  baseGrad.addColorStop(0.84, '#0c0d10');
  baseGrad.addColorStop(1, '#08090b');
  ctx.fillStyle = baseGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.48, 0, Math.PI * 2);
  ctx.fill();

  // Warm recessed golden ring glow inside bezel
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 178, 64, 0.82)';
  ctx.lineWidth = 10;
  ctx.shadowColor = 'rgba(255, 152, 28, 0.95)';
  ctx.shadowBlur = 24;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.39, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Outer crisp silver hairline
  ctx.strokeStyle = 'rgba(220, 226, 236, 0.32)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.455, 0, Math.PI * 2);
  ctx.stroke();

  // Glowing golden chevron (< or >)
  const dir = direction === 'prev' ? -1 : 1;
  ctx.save();
  ctx.translate(cx + dir * 6, cy);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Soft outer halo pass
  ctx.strokeStyle = 'rgba(255, 168, 42, 0.72)';
  ctx.lineWidth = 38;
  ctx.shadowColor = 'rgba(255, 155, 22, 1)';
  ctx.shadowBlur = 32;
  ctx.beginPath();
  ctx.moveTo(-dir * 42, -72);
  ctx.lineTo(dir * 38, 0);
  ctx.lineTo(-dir * 42, 72);
  ctx.stroke();

  // Hot white-gold core pass
  ctx.strokeStyle = '#ffe9b8';
  ctx.lineWidth = 18;
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.moveTo(-dir * 42, -72);
  ctx.lineTo(dir * 38, 0);
  ctx.lineTo(-dir * 42, 72);
  ctx.stroke();
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/**
 * Soft additive golden bloom sprite used on pressed keys.
 */
export function createGlowTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;

  const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, size * 0.5);
  grad.addColorStop(0.0, 'rgba(255, 240, 185, 1.0)');
  grad.addColorStop(0.18, 'rgba(255, 198, 78, 0.85)');
  grad.addColorStop(0.42, 'rgba(255, 148, 22, 0.36)');
  grad.addColorStop(0.72, 'rgba(255, 118, 12, 0.08)');
  grad.addColorStop(1.0, 'rgba(255, 100, 0, 0.0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Crisp glowing golden musical note glyph sprites matching the reference image.
 */
export function createNoteGlyphTextures() {
  const glyphs = [
    { char: '𝄞', size: 220, yOffset: 10 },
    { char: '♪', size: 175, yOffset: 4 },
    { char: '♫', size: 168, yOffset: 4 },
  ];

  return glyphs.map(({ char, size, yOffset }) => {
    const dim = 256;
    const canvas = document.createElement('canvas');
    canvas.width = dim;
    canvas.height = dim;
    const ctx = canvas.getContext('2d');

    ctx.clearRect(0, 0, dim, dim);

    // Subtle warm radial halo behind symbol
    const halo = ctx.createRadialGradient(dim / 2, dim / 2, 6, dim / 2, dim / 2, dim * 0.44);
    halo.addColorStop(0, 'rgba(255, 190, 62, 0.36)');
    halo.addColorStop(0.55, 'rgba(255, 145, 20, 0.09)');
    halo.addColorStop(1, 'rgba(255, 120, 0, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, dim, dim);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `${size}px "Segoe UI Symbol", "Apple Symbols", "Noto Music", serif`;

    // Outer warm bloom pass
    ctx.save();
    ctx.fillStyle = '#ffaa28';
    ctx.shadowColor = 'rgba(255, 160, 26, 0.95)';
    ctx.shadowBlur = 28;
    ctx.fillText(char, dim / 2, dim / 2 + yOffset);
    ctx.restore();

    // Inner bright gold-white core
    ctx.save();
    const textGrad = ctx.createLinearGradient(0, dim * 0.2, 0, dim * 0.8);
    textGrad.addColorStop(0, '#fff4cf');
    textGrad.addColorStop(0.5, '#ffd06c');
    textGrad.addColorStop(1, '#ff9d22');
    ctx.fillStyle = textGrad;
    ctx.shadowColor = 'rgba(255, 210, 100, 0.8)';
    ctx.shadowBlur = 10;
    ctx.fillText(char, dim / 2, dim / 2 + yOffset);
    ctx.restore();

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  });
}

/**
 * Tiny golden spark bokeh texture for ambient rising particle dust.
 */
export function createSparkTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255, 250, 224, 1)');
  grad.addColorStop(0.24, 'rgba(255, 206, 86, 0.92)');
  grad.addColorStop(0.58, 'rgba(255, 148, 20, 0.22)');
  grad.addColorStop(1, 'rgba(255, 120, 0, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Crisp transparent PC keycap label texture stamped flat on each piano key.
 */
export function createKeyLabelTexture(label, isBlack = false) {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, size, size);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `600 ${isBlack ? 64 : 68}px "Inter", "Segoe UI", system-ui, sans-serif`;
  ctx.fillStyle = isBlack ? 'rgba(232, 236, 242, 0.82)' : 'rgba(28, 32, 38, 0.78)';
  ctx.fillText(label, size / 2, size / 2 + 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
