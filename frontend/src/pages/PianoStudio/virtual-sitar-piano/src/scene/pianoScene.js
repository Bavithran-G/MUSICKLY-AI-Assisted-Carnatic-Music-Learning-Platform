/**
 * Three.js scene controller:
 *  - Pure black minimalist studio background
 *  - Procedural PMREM studio reflection environment (zero external HDR files)
 *  - Crisp metallic specular highlights & realistic shadows
 *  - Pooled warm golden PointLights illuminating neighboring keys when pressed
 *  - Responsive framing so all 28 keys and both side-cheek buttons always fit cleanly
 */

import * as THREE from 'three';
import { buildPianoModel } from './pianoBuilder.js';
import { ParticleEffects } from './particles.js';
import { OctaveScrollbar3D } from './octaveScrollbar3D.js';
import { createBrushedMetalTextures } from './textures.js';

/**
 * Generate a sleek studio softbox reflection environment in memory
 * so brushed metal, polished chrome, and glossy keys gleam realistically.
 */
function createStudioEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x040507);

  const addPanel = (w, h, color, intensity, pos, lookAt = [0, 0, 0]) => {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.position.set(...pos);
    mesh.lookAt(...lookAt);
    envScene.add(mesh);
  };

  // Overhead wide key softbox strip (creates sleek chrome/key reflections)
  addPanel(28, 3.6, 0xffffff, 2.8, [0, 9.5, 4.5], [0, 0, 0]);
  // Secondary cooler upper back rim strip
  addPanel(32, 2.8, 0xdde6ff, 2.2, [0, 8.2, -7.2], [0, 0, 0]);
  // Left & right angled cheek rim lights
  addPanel(7, 6.5, 0xf6f8ff, 2.3, [-13, 4.2, 5.5], [0, 0, 0]);
  addPanel(7, 6.5, 0xfff8ee, 2.3, [13, 4.2, 5.5], [0, 0, 0]);
  // Low subtle front fill strip for front chrome bevel gleam
  addPanel(26, 2.2, 0xc8d2e2, 1.15, [0, 1.4, 11], [0, 0, 0]);
  // Soft warm hint overhead for gold harmony
  addPanel(10, 4, 0xffd592, 0.45, [0, 6.5, 0.5], [0, 0, 0]);

  const rt = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return rt.texture;
}

export class PianoScene {
  constructor(container) {
    this.container = container;
    this.clock = new THREE.Clock();
    this.rafId = null;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xffffff);

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);

    this.camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 100);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.appendChild(this.renderer.domElement);

    // Procedural metallic studio environment reflections
    this.envTexture = createStudioEnvironment(this.renderer);
    this.scene.environment = this.envTexture;

    // --- Studio Lighting Rig ---
    const ambient = new THREE.AmbientLight(0xd6deeb, 0.34);
    this.scene.add(ambient);

    const hemi = new THREE.HemisphereLight(0xf2f5fc, 0x16181e, 0.62);
    this.scene.add(hemi);

    // Main sculpted overhead key light with soft realistic shadows
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.15);
    keyLight.position.set(1.2, 11.5, 6.8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.left = -9;
    keyLight.shadow.camera.right = 9;
    keyLight.shadow.camera.top = 5;
    keyLight.shadow.camera.bottom = -5;
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 26;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.02;
    this.scene.add(keyLight);

    // Cool left & warm-neutral right rim lights accentuate the curved metallic side cheeks
    const leftRim = new THREE.DirectionalLight(0xdbe5f8, 1.15);
    leftRim.position.set(-10, 5.2, -2.5);
    this.scene.add(leftRim);

    const rightRim = new THREE.DirectionalLight(0xf7eee2, 1.08);
    rightRim.position.set(10, 5.2, -2.5);
    this.scene.add(rightRim);

    // Front bevel polish light
    const frontFill = new THREE.DirectionalLight(0xeef2f8, 0.52);
    frontFill.position.set(0, 2.1, 10.5);
    this.scene.add(frontFill);

    // Build sculpted 28-key metallic piano
    this.piano = buildPianoModel();
    this.piano.group.position.set(0, -0.78, 0);
    this.scene.add(this.piano.group);

    // Build high-poly 3D full-range 88-key octave navigation scrollbar directly beneath the piano
    const scrollMetalTex = createBrushedMetalTextures();
    this.scrollbar = new OctaveScrollbar3D({
      totalWidth: this.piano.metrics.totalWidth * 0.94,
      initialOctave: 3,
      metalTextures: scrollMetalTex,
    });
    this.scrollbar.group.position.set(0, -2.02, 2.72);
    this.scrollbar.group.rotation.x = -0.34;
    this.scene.add(this.scrollbar.group);

    // Subtle shadow receiver keeping pure #ffffff studio background with zero horizon band
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(46, 26),
      new THREE.ShadowMaterial({ opacity: 0.22 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, -1.36, 0);
    floor.receiveShadow = true;
    this.scene.add(floor);

    // Pooled dynamic warm golden lights for realistic key-glow spill on neighbors
    this.glowLights = [];
    for (let i = 0; i < 6; i += 1) {
      const pl = new THREE.PointLight(0xffa928, 0, 5.8, 1.7);
      pl.position.set(0, 0, 0);
      this.scene.add(pl);
      this.glowLights.push({ light: pl, slotIndex: -1, intensity: 0 });
    }

    // Subtle permanent warm lights gently kissing the < and > side buttons
    const leftBtnGlow = new THREE.PointLight(0xffa528, 0.9, 2.6, 2);
    leftBtnGlow.position.set(-this.piano.metrics.innerHalfW - 0.5, -0.03, 2.1);
    this.scene.add(leftBtnGlow);

    const rightBtnGlow = new THREE.PointLight(0xffa528, 0.9, 2.6, 2);
    rightBtnGlow.position.set(this.piano.metrics.innerHalfW + 0.5, -0.03, 2.1);
    this.scene.add(rightBtnGlow);

    // Floating musical notes & golden spark particles
    this.particles = new ParticleEffects(this.scene);

    // Reusable vector for burst origins
    this._tmpVec = new THREE.Vector3();

    this.resize();
    this._handleResize = () => this.resize();
    window.addEventListener('resize', this._handleResize);

    this._animate = () => this.tick();
    this.rafId = window.requestAnimationFrame(this._animate);
  }

  get domElement() {
    return this.renderer.domElement;
  }

  resize() {
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);
    const aspect = width / height;

    this.camera.aspect = aspect;

    // Fit full 28-key width + curved side cheeks comfortably with generous black stage above
    // for floating golden musical notes and the clean Carnatic swara text.
    const totalW = this.piano.metrics.totalWidth; // ~14.0
    const fovRad = THREE.MathUtils.degToRad(this.camera.fov);
    const hFov = 2 * Math.atan(Math.tan(fovRad / 2) * aspect);

    const horizontalFitDist = (totalW * 0.635) / Math.tan(hFov / 2);
    const baseDist = Math.max(13.8, horizontalFitDist);

    // Slightly elevated front-center angle matching the reference composition (piano + 3D scrollbar)
    this.camera.position.set(0, baseDist * 0.42 + 0.15, baseDist * 0.94);
    // Aim gently so piano sits center-low and 3D octave scrollbar sits cleanly beneath it
    this.camera.lookAt(0, 0.05, 0.35);

    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  setKeyPressed(slotIndex, isPressed) {
    const key = this.piano.keys[slotIndex];
    if (!key) return;
    key.pressed = isPressed;

    if (isPressed) {
      // Emit floating golden musical notes & dust sparks right above pressed key
      this._getKeyWorldOrigin(key, this._tmpVec);
      this.particles.emitKeyBurst(this._tmpVec, key.isBlack);
      this._assignGlowLight(slotIndex);
    }
  }

  setOctaveButtonState(side, { hover, pressed, disabled } = {}) {
    const btn = this.piano.octaveButtons[side];
    if (!btn) return;
    if (typeof hover === 'boolean') btn.hoverAnim = hover ? 1 : 0;
    if (typeof pressed === 'boolean') btn.pressAnim = pressed ? 1 : 0;
    if (typeof disabled === 'boolean') btn.disabled = disabled;
  }

  setOctaveScrollbar(baseOctave, options) {
    this.scrollbar?.setBaseOctave(baseOctave, options);
  }

  pulseOctaveShift(side) {
    const btn = this.piano.octaveButtons[side];
    if (!btn) return;
    btn.pressAnim = 1.0;
    // Brief subtle golden shimmer sweep across keys to confirm octave shift
    for (const k of this.piano.keys) {
      if (!k.pressed) {
        k.glow = Math.max(k.glow, 0.18);
      }
    }
  }

  _getKeyWorldOrigin(key, out) {
    out.set(
      key.worldX,
      this.piano.group.position.y + key.worldTopY,
      this.piano.group.position.z + key.worldZ
    );
    return out;
  }

  _assignGlowLight(slotIndex) {
    // Reuse light already bound to this key
    const existing = this.glowLights.find((g) => g.slotIndex === slotIndex);
    if (existing) {
      existing.intensity = 1.0;
      return;
    }
    // Otherwise grab the dimmest available pooled light
    let best = this.glowLights[0];
    for (const candidate of this.glowLights) {
      if (candidate.intensity < best.intensity) {
        best = candidate;
      }
    }
    best.slotIndex = slotIndex;
    best.intensity = 1.0;
  }

  tick() {
    this.rafId = window.requestAnimationFrame(this._animate);
    const dt = Math.min(0.05, this.clock.getDelta());

    // Update all 28 keys: mechanical pivot dip + warm golden luminescence
    for (const key of this.piano.keys) {
      const targetAngle = key.pressed ? key.maxAngle : 0;
      const angleSpeed = key.pressed ? 34 : 18;
      key.angle += (targetAngle - key.angle) * Math.min(1, angleSpeed * dt);
      key.pivot.rotation.x = key.angle;

      const targetGlow = key.pressed ? 1.0 : 0.0;
      const glowSpeed = key.pressed ? 38 : 6.2;
      key.glow += (targetGlow - key.glow) * Math.min(1, glowSpeed * dt);

      if (key.isBlack) {
        key.mat.emissiveIntensity = key.glow * 0.92;
        key.glowMat.opacity = key.glow * 0.56;
        key.seamGlowMat.opacity = key.glow * 0.88;
      } else {
        key.mat.emissiveIntensity = key.glow * 0.58;
        key.glowMat.opacity = key.glow * 0.62;
        key.seamGlowMat.opacity = key.glow * 0.92;
      }

      if (key.pressed) {
        this._getKeyWorldOrigin(key, this._tmpVec);
        this.particles.emitSustainSpark(this._tmpVec, key.isBlack);
      }
    }

    // Update pooled golden PointLights casting rich real reflections onto neighboring keys
    for (const g of this.glowLights) {
      if (g.slotIndex < 0) {
        g.light.intensity = 0;
        continue;
      }
      const key = this.piano.keys[g.slotIndex];
      if (!key) {
        g.light.intensity = 0;
        continue;
      }
      const target = key.pressed ? 1.0 : 0.0;
      g.intensity += (target - g.intensity) * Math.min(1, (key.pressed ? 30 : 7.5) * dt);

      this._getKeyWorldOrigin(key, this._tmpVec);
      g.light.position.set(this._tmpVec.x, this._tmpVec.y + 0.55, this._tmpVec.z + 0.12);
      g.light.intensity = g.intensity * (key.isBlack ? 5.6 : 4.8);

      if (g.intensity < 0.01 && !key.pressed) {
        g.slotIndex = -1;
        g.light.intensity = 0;
      }
    }

    // Update embedded curved side-cheek octave buttons (< and >)
    for (const side of ['prev', 'next']) {
      const btn = this.piano.octaveButtons[side];
      btn.pressAnim = Math.max(0, btn.pressAnim - dt * 5.2);
      const disabledMul = btn.disabled ? 0.38 : 1.0;
      const glowTarget = (0.34 + btn.hoverAnim * 0.28 + btn.pressAnim * 0.42) * disabledMul;
      btn.haloMat.opacity += (glowTarget - btn.haloMat.opacity) * Math.min(1, 14 * dt);
      btn.faceMat.color.setScalar(btn.disabled ? 0.46 : 1.0 + btn.hoverAnim * 0.12);

      // Subtle tactile click depression into the curved cheek
      const push = btn.pressAnim * 0.045;
      btn.group.position.z = btn.baseZ - push * 0.78;
      btn.group.position.y = btn.baseY - push * 0.45;
    }

    // Update high-poly 3D octave scrollbar window glide
    this.scrollbar?.update(dt);

    // Update floating golden musical notes and sparks
    this.particles.update(dt);

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    window.removeEventListener('resize', this._handleResize);
    this.envTexture.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
