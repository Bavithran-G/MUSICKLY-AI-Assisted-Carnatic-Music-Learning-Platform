/**
 * Floating golden musical notes and shimmering spark particle system.
 * Rises gracefully from pressed keys and dissolves softly into the dark background.
 */

import * as THREE from 'three';
import { createNoteGlyphTextures, createSparkTexture } from './textures.js';

export class ParticleEffects {
  constructor(scene) {
    this.group = new THREE.Group();
    this.group.name = 'floating-particles';
    scene.add(this.group);

    this.noteTextures = createNoteGlyphTextures();
    this.sparkTexture = createSparkTexture();
    this.particles = [];
    this.maxParticles = 140;
    this.glyphCounter = 0;
  }

  /**
   * Spawn a burst of golden musical notes and fine dust sparks at the given key world position.
   */
  emitKeyBurst(origin, isBlack = false) {
    // Emit 1–2 crisp musical note glyphs
    const noteCount = 1 + (Math.random() > 0.62 ? 1 : 0);
    for (let i = 0; i < noteCount; i += 1) {
      // Gently favor treble clef occasionally for signature visual richness
      const roll = Math.random();
      const texIndex = roll < 0.22 ? 0 : roll < 0.65 ? 1 : 2;
      const tex = this.noteTextures[texIndex];
      const baseScale = texIndex === 0 ? 0.92 : 0.62 + Math.random() * 0.22;

      const mat = new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });

      const sprite = new THREE.Sprite(mat);
      const startX = origin.x + (Math.random() - 0.5) * 0.52;
      const startY = origin.y + (isBlack ? 0.42 : 0.28) + i * 0.18;
      const startZ = origin.z - 0.25 + (Math.random() - 0.5) * 0.35;

      sprite.position.set(startX, startY, startZ);
      sprite.scale.set(baseScale * 0.6, baseScale * 0.6, 1);

      this.group.add(sprite);
      this._push({
        sprite,
        mat,
        age: 0,
        life: 1.55 + Math.random() * 0.85,
        vy: 1.15 + Math.random() * 0.55,
        vx: (Math.random() - 0.5) * 0.48,
        vz: -0.18 + (Math.random() - 0.5) * 0.24,
        swayAmp: 0.18 + Math.random() * 0.24,
        swayFreq: 1.6 + Math.random() * 1.4,
        phase: Math.random() * Math.PI * 2,
        rotStart: (Math.random() - 0.5) * 0.26,
        rotVel: (Math.random() - 0.5) * 0.22,
        baseScale,
        peakOpacity: 0.92 + Math.random() * 0.08,
        kind: 'note',
      });
    }

    // Emit warm shimmering micro-sparks
    const sparkCount = 9;
    for (let i = 0; i < sparkCount; i += 1) {
      this._emitSpark(origin, isBlack, false);
    }
    this.glyphCounter += 1;
  }

  /**
   * Subtle continuous ember shimmer while a key is held down.
   */
  emitSustainSpark(origin, isBlack = false) {
    if (Math.random() < 0.22) {
      this._emitSpark(origin, isBlack, true);
    }
  }

  _emitSpark(origin, isBlack, gentle) {
    const mat = new THREE.SpriteMaterial({
      map: this.sparkTexture,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(mat);
    const scale = gentle ? 0.09 + Math.random() * 0.11 : 0.1 + Math.random() * 0.18;

    sprite.position.set(
      origin.x + (Math.random() - 0.5) * 0.72,
      origin.y + (isBlack ? 0.34 : 0.16) + Math.random() * 0.18,
      origin.z + (Math.random() - 0.5) * 0.9
    );
    sprite.scale.set(scale, scale, 1);

    this.group.add(sprite);
    this._push({
      sprite,
      mat,
      age: 0,
      life: gentle ? 0.95 + Math.random() * 0.6 : 1.15 + Math.random() * 0.9,
      vy: (gentle ? 0.65 : 0.95) + Math.random() * 0.75,
      vx: (Math.random() - 0.5) * (gentle ? 0.35 : 0.65),
      vz: (Math.random() - 0.5) * 0.4,
      swayAmp: 0.08 + Math.random() * 0.16,
      swayFreq: 2.2 + Math.random() * 2.0,
      phase: Math.random() * Math.PI * 2,
      rotStart: 0,
      rotVel: 0,
      baseScale: scale,
      peakOpacity: 0.72 + Math.random() * 0.28,
      kind: 'spark',
    });
  }

  _push(particle) {
    if (this.particles.length >= this.maxParticles) {
      const oldest = this.particles.shift();
      this.group.remove(oldest.sprite);
      oldest.mat.dispose();
    }
    this.particles.push(particle);
  }

  update(dt) {
    for (let i = this.particles.length - 1; i >= 0; i -= 1) {
      const p = this.particles[i];
      p.age += dt;
      const t = p.age / p.life;

      if (t >= 1) {
        this.group.remove(p.sprite);
        p.mat.dispose();
        this.particles.splice(i, 1);
        continue;
      }

      // Smooth fade-in then graceful dissolve
      const fadeIn = Math.min(1, t / 0.14);
      const fadeOut = Math.pow(1 - t, p.kind === 'note' ? 1.55 : 1.3);
      p.mat.opacity = p.peakOpacity * fadeIn * fadeOut;

      // Buoyant drift with sinusoidal sway
      const sway = Math.sin(p.age * p.swayFreq + p.phase) * p.swayAmp * dt;
      p.sprite.position.x += p.vx * dt + sway;
      p.sprite.position.y += p.vy * dt * (1 - t * 0.28);
      p.sprite.position.z += p.vz * dt;

      if (p.kind === 'note') {
        const s = p.baseScale * (0.72 + 0.42 * Math.sin(Math.min(1, t * 1.4) * Math.PI * 0.5) + t * 0.16);
        p.sprite.scale.set(s, s, 1);
        p.mat.rotation = p.rotStart + p.rotVel * p.age;
      } else {
        const twinkle = 0.72 + 0.28 * Math.sin(p.age * 11 + p.phase);
        const s = p.baseScale * (1 - t * 0.45) * twinkle;
        p.sprite.scale.set(s, s, 1);
      }
    }
  }
}
