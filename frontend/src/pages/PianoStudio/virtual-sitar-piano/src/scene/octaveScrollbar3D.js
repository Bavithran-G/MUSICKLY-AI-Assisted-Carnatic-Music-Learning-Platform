/**
 * High-Poly 3D Full-Range Octave Navigation Scrollbar (MIDI 22..109, 88 keys: A#0..C#8).
 *
 * Designed to match the attached reference strip:
 *  - Sculpted, multi-bevel brushed gunmetal housing with polished chrome perimeter rim
 *  - 88 individually extruded high-poly beveled miniature 3D keys (51 white, 37 black)
 *  - Smooth sliding translucent highlight window framing the exact active 28-key range
 *  - Dimmed translucent shading over inactive octaves outside the active window
 *  - Supports direct clicking and smooth horizontal drag-scrubbing in 3D via raycasting
 */

import * as THREE from 'three';
import {
  IS_BLACK_SEMITONE,
  KEY_OFFSET_MAX,
  KEY_OFFSET_MIN,
  MAX_BASE_OCTAVE,
  MIN_BASE_OCTAVE,
  mod12,
  offsetToMidi,
} from '../theory/musicTheory.js';

const SCROLL_MIN_MIDI = offsetToMidi(KEY_OFFSET_MIN, MIN_BASE_OCTAVE); // 22 (A#0)
const SCROLL_MAX_MIDI = offsetToMidi(KEY_OFFSET_MAX, MAX_BASE_OCTAVE); // 109 (C#8)

const BLACK_SHIFT = Object.freeze({
  1: -0.04,
  3:  0.04,
  6: -0.06,
  8:  0.00,
  10: 0.06,
});

function createBeveledRectShape(w, h, r) {
  const hw = w / 2;
  const hh = h / 2;
  const rad = Math.min(r, hw * 0.45, hh * 0.45);
  const s = new THREE.Shape();
  s.moveTo(-hw + rad, -hh);
  s.lineTo(hw - rad, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + rad);
  s.lineTo(hw, hh - rad);
  s.quadraticCurveTo(hw, hh, hw - rad, hh);
  s.lineTo(-hw + rad, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - rad);
  s.lineTo(-hw, -hh + rad);
  s.quadraticCurveTo(-hw, -hh, -hw + rad, -hh);
  return s;
}

/**
 * High-poly sculpted miniature white key with smooth multi-segment bevels.
 */
function createMiniWhiteKeyGeo(width, height, depth) {
  const bevel = Math.min(0.014, width * 0.12);
  const shape = createBeveledRectShape(width - bevel * 2, height - bevel * 2, 0.014);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.02, depth - bevel * 2),
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 6,
    curveSegments: 10,
  });
  geo.center();
  geo.computeVertexNormals();
  return geo;
}

/**
 * High-poly sculpted miniature black key with chamfered slope and smooth bevels.
 */
function createMiniBlackKeyGeo(width, height, depth) {
  const bevel = Math.min(0.012, width * 0.16);
  const shape = createBeveledRectShape(width - bevel * 2, height - bevel * 2, 0.012);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.02, depth - bevel * 2),
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel * 0.9,
    bevelSegments: 6,
    curveSegments: 10,
  });
  geo.center();
  geo.computeVertexNormals();
  return geo;
}

/**
 * High-poly rounded hollow frame used for the outer chrome bezel and sliding window bracket.
 */
function createHollowFrameGeo(outerW, outerH, borderW, borderH, depth, bevel = 0.014) {
  const outer = createBeveledRectShape(outerW, outerH, 0.055);
  const ihw = outerW / 2 - borderW;
  const ihh = outerH / 2 - borderH;
  const ir = 0.028;

  const hole = new THREE.Path();
  hole.moveTo(-ihw + ir, -ihh);
  hole.lineTo(ihw - ir, -ihh);
  hole.quadraticCurveTo(ihw, -ihh, ihw, -ihh + ir);
  hole.lineTo(ihw, ihh - ir);
  hole.quadraticCurveTo(ihw, ihh, ihw - ir, ihh);
  hole.lineTo(-ihw + ir, ihh);
  hole.quadraticCurveTo(-ihw, ihh, -ihw, ihh - ir);
  hole.lineTo(-ihw, -ihh + ir);
  hole.quadraticCurveTo(-ihw, -ihh, -ihw + ir, -ihh);
  outer.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(outer, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel * 0.85,
    bevelSegments: 6,
    curveSegments: 16,
  });
  geo.center();
  geo.computeVertexNormals();
  return geo;
}

/**
 * Build the 88-key horizontal coordinate descriptors (MIDI 22..109).
 */
function buildFullRangeLayout() {
  const keys = [];
  let whiteIdx = 0;

  for (let midi = SCROLL_MIN_MIDI; midi <= SCROLL_MAX_MIDI; midi += 1) {
    const pc = mod12(midi);
    const isBlack = IS_BLACK_SEMITONE[pc];
    if (!isBlack) {
      keys.push({ midi, pc, isBlack: false, xUnit: whiteIdx });
      whiteIdx += 1;
    } else {
      const shift = BLACK_SHIFT[pc] ?? 0;
      keys.push({ midi, pc, isBlack: true, xUnit: whiteIdx - 0.5 + shift });
    }
  }

  const whiteCount = whiteIdx; // 51
  const centerX = (whiteCount - 1) / 2;
  for (const k of keys) {
    k.xUnit -= centerX;
  }

  // Span includes slight outer overhang of leftmost A#0 and rightmost C#8
  const minUnit = -centerX - 0.72;
  const maxUnit = centerX + 0.72;
  return { keys, whiteCount, minUnit, maxUnit, spanUnits: maxUnit - minUnit };
}

export class OctaveScrollbar3D {
  constructor({ totalWidth = 13.6, initialOctave = 3, metalTextures } = {}) {
    this.group = new THREE.Group();
    this.group.name = 'octave-scrollbar-3d';

    const layout = buildFullRangeLayout();
    this.layout = layout;

    const frameHeight = 0.88;
    const frameDepth = 0.24;
    const innerPadX = 0.16;
    const innerPadY = 0.1;

    this.innerWidth = totalWidth - innerPadX * 2;
    this.innerHeight = frameHeight - innerPadY * 2;
    this.unitToX = this.innerWidth / layout.spanUnits;

    // Shared high-craft metallic materials
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x262a33,
      map: metalTextures?.colorMap || null,
      roughnessMap: metalTextures?.roughnessMap || null,
      metalness: 0.9,
      roughness: 0.26,
    });

    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0x5c6473,
      metalness: 0.94,
      roughness: 0.22,
    });

    // Outer beveled dark gunmetal housing
    const backing = new THREE.Mesh(
      new THREE.ExtrudeGeometry(createBeveledRectShape(totalWidth, frameHeight, 0.075), {
        depth: frameDepth,
        bevelEnabled: true,
        bevelThickness: 0.028,
        bevelSize: 0.024,
        bevelSegments: 8,
        curveSegments: 20,
      }),
      bodyMat
    );
    backing.geometry.center();
    backing.position.z = -frameDepth * 0.45;
    backing.receiveShadow = true;
    backing.castShadow = true;
    this.group.add(backing);

    // Recessed jet-black trough behind the 88 miniature keys
    const trough = new THREE.Mesh(
      new THREE.PlaneGeometry(this.innerWidth + 0.06, this.innerHeight + 0.04),
      new THREE.MeshStandardMaterial({ color: 0x050608, roughness: 0.68, metalness: 0.25 })
    );
    trough.position.z = 0.028;
    this.group.add(trough);

    // Polished chrome outer perimeter bezel
    const outerChromeFrame = new THREE.Mesh(
      createHollowFrameGeo(totalWidth + 0.03, frameHeight + 0.03, 0.14, 0.09, 0.04, 0.018),
      chromeMat
    );
    outerChromeFrame.position.z = 0.075;
    this.group.add(outerChromeFrame);

    // High-poly 88 individual miniature 3D keys
    const whiteW = this.unitToX * 0.9;
    const whiteH = this.innerHeight - 0.04;
    const whiteD = 0.095;
    const blackW = this.unitToX * 0.58;
    const blackH = this.innerHeight * 0.62;
    const blackD = 0.088;

    const whiteGeo = createMiniWhiteKeyGeo(whiteW, whiteH, whiteD);
    const blackGeo = createMiniBlackKeyGeo(blackW, blackH, blackD);

    this.keyByMidi = new Map();
    this.keyMeshes = [];

    for (const k of layout.keys) {
      const x = k.xUnit * this.unitToX;
      if (!k.isBlack) {
        const mat = new THREE.MeshPhysicalMaterial({
          color: 0xffffff,
          roughness: 0.16,
          metalness: 0.04,
          clearcoat: 0.92,
          clearcoatRoughness: 0.07,
        });
        const mesh = new THREE.Mesh(whiteGeo, mat);
        mesh.position.set(x, 0, 0.068);
        this.group.add(mesh);
        this.keyByMidi.set(k.midi, { ...k, x, mat, brightness: 0.44 });
        this.keyMeshes.push(mesh);
      } else {
        const mat = new THREE.MeshPhysicalMaterial({
          color: 0x0b0c10,
          roughness: 0.12,
          metalness: 0.25,
          clearcoat: 1.0,
          clearcoatRoughness: 0.05,
        });
        const mesh = new THREE.Mesh(blackGeo, mat);
        mesh.position.set(x, (whiteH - blackH) / 2, 0.118);
        this.group.add(mesh);
        this.keyByMidi.set(k.midi, { ...k, x, mat, brightness: 0.3 });
        this.keyMeshes.push(mesh);
      }
    }

    // Compute exact active 28-key window width from MIDI 46..73 (A#2..C#5)
    const sampleLow = this.keyByMidi.get(offsetToMidi(KEY_OFFSET_MIN, initialOctave)).x;
    const sampleHigh = this.keyByMidi.get(offsetToMidi(KEY_OFFSET_MAX, initialOctave)).x;
    this.windowWidth = (sampleHigh - sampleLow) + blackW * 1.18;

    // Translucent dark shading veils outside the active window (matches reference contrast)
    const shadeMat = new THREE.MeshBasicMaterial({
      color: 0x05080f,
      transparent: true,
      opacity: 0.68,
      depthWrite: false,
    });
    this.leftShade = new THREE.Mesh(new THREE.PlaneGeometry(1, this.innerHeight + 0.02), shadeMat);
    this.leftShade.position.z = 0.172;
    this.group.add(this.leftShade);

    this.rightShade = new THREE.Mesh(new THREE.PlaneGeometry(1, this.innerHeight + 0.02), shadeMat);
    this.rightShade.position.z = 0.172;
    this.group.add(this.rightShade);

    // High-poly sculpted sliding window bracket framing the active 28 keys
    this.windowGroup = new THREE.Group();
    this.windowGroup.name = 'octave-scroll-window';

    const windowFrameMat = new THREE.MeshPhysicalMaterial({
      color: 0xeef3fa,
      metalness: 0.9,
      roughness: 0.1,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      emissive: new THREE.Color(0xcfdaf0),
      emissiveIntensity: 0.22,
    });
    const windowFrame = new THREE.Mesh(
      createHollowFrameGeo(this.windowWidth + 0.08, this.innerHeight + 0.05, 0.055, 0.045, 0.042, 0.012),
      windowFrameMat
    );
    windowFrame.position.z = 0.19;
    this.windowGroup.add(windowFrame);

    // Subtle crisp glass sheen pane inside active window
    this.windowGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(this.windowWidth, this.innerHeight),
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.065,
        depthWrite: false,
      })
    );
    this.windowGlass.position.z = 0.176;
    this.windowGroup.add(this.windowGlass);

    this.group.add(this.windowGroup);

    // Slightly padded invisible raycast hit plane covering the entire scrollbar track
    this.hitMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(totalWidth + 0.2, frameHeight + 0.26),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    this.hitMesh.position.z = 0.22;
    this.hitMesh.userData.scrollbarTrack = true;
    this.group.add(this.hitMesh);

    // Animation state
    this.baseOctave = initialOctave;
    this.isDragging = false;
    this.hovered = false;
    this.currentWindowX = this._getWindowXForOctave(initialOctave);
    this.targetWindowX = this.currentWindowX;
    this._syncVisuals();
  }

  _getWindowXForOctave(oct) {
    const lowX = this.keyByMidi.get(offsetToMidi(KEY_OFFSET_MIN, oct)).x;
    const highX = this.keyByMidi.get(offsetToMidi(KEY_OFFSET_MAX, oct)).x;
    return (lowX + highX) / 2;
  }

  getWindowBounds() {
    const minX = this._getWindowXForOctave(MIN_BASE_OCTAVE);
    const maxX = this._getWindowXForOctave(MAX_BASE_OCTAVE);
    return { minX, maxX };
  }

  /**
   * Snap logical octave (1..6) and smoothly animate the 3D window frame there.
   */
  setBaseOctave(oct, { immediate = false } = {}) {
    const clamped = Math.max(MIN_BASE_OCTAVE, Math.min(MAX_BASE_OCTAVE, oct));
    this.baseOctave = clamped;
    this.targetWindowX = this._getWindowXForOctave(clamped);
    if (immediate) {
      this.currentWindowX = this.targetWindowX;
      this._syncVisuals();
    }
  }

  /**
   * Map a world-space raycast hit point on the scrollbar to a continuous target X
   * and nearest valid baseOctave (1..6).
   */
  getOctaveAtWorldPoint(worldPoint) {
    const local = this.group.worldToLocal(worldPoint.clone());
    const { minX, maxX } = this.getWindowBounds();
    const clampedX = Math.max(minX, Math.min(maxX, local.x));
    const norm = (clampedX - minX) / (maxX - minX || 1);
    const nearestOct = Math.round(MIN_BASE_OCTAVE + norm * (MAX_BASE_OCTAVE - MIN_BASE_OCTAVE));
    return {
      clampedX,
      octave: Math.max(MIN_BASE_OCTAVE, Math.min(MAX_BASE_OCTAVE, nearestOct)),
    };
  }

  setDragging(active) {
    this.isDragging = active;
  }

  setDraggedX(clampedX) {
    this.targetWindowX = clampedX;
    this.currentWindowX = clampedX;
    this._syncVisuals();
  }

  setHovered(hovered) {
    this.hovered = hovered;
  }

  _syncVisuals() {
    this.windowGroup.position.x = this.currentWindowX;

    const trackLeft = -this.innerWidth / 2 - 0.03;
    const trackRight = this.innerWidth / 2 + 0.03;
    const winLeft = Math.max(trackLeft, this.currentWindowX - this.windowWidth / 2);
    const winRight = Math.min(trackRight, this.currentWindowX + this.windowWidth / 2);

    const leftW = Math.max(0.001, winLeft - trackLeft);
    this.leftShade.scale.x = leftW;
    this.leftShade.position.x = trackLeft + leftW / 2;
    this.leftShade.visible = leftW > 0.02;

    const rightW = Math.max(0.001, trackRight - winRight);
    this.rightShade.scale.x = rightW;
    this.rightShade.position.x = winRight + rightW / 2;
    this.rightShade.visible = rightW > 0.02;

    // Emphasize bright white & deep black keys inside active window vs softly dimmed outside
    const activeLowMidi = offsetToMidi(KEY_OFFSET_MIN, this.baseOctave);
    const activeHighMidi = offsetToMidi(KEY_OFFSET_MAX, this.baseOctave);
    for (const k of this.keyByMidi.values()) {
      const inWindow = k.midi >= activeLowMidi && k.midi <= activeHighMidi;
      if (!k.isBlack) {
        const s = inWindow ? 1.0 : 0.36;
        k.mat.color.setRGB(s, s, s);
      } else {
        const s = inWindow ? 0.025 : 0.06;
        k.mat.color.setRGB(s, s, s * 1.15);
      }
    }
  }

  update(dt) {
    if (!this.isDragging) {
      const diff = this.targetWindowX - this.currentWindowX;
      if (Math.abs(diff) > 0.0008) {
        this.currentWindowX += diff * Math.min(1, 18 * dt);
        this._syncVisuals();
      }
    }
    const targetGlass = this.isDragging ? 0.14 : this.hovered ? 0.095 : 0.06;
    this.windowGlass.material.opacity += (targetGlass - this.windowGlass.material.opacity) * Math.min(1, 14 * dt);
  }
}
