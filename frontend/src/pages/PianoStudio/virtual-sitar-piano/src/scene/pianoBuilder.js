/**
 * Sculpted 3D Metallic Piano Chassis, Curved Side Cheeks, Chrome Trim,
 * Embedded Glowing Octave Buttons (< / >), and 28 Beveled Interactive Keys.
 */

import * as THREE from 'three';
import { buildKeyLayout } from '../theory/musicTheory.js';
import {
  createBrushedMetalTextures,
  createGlowTexture,
  createKeyLabelTexture,
  createOctaveButtonTexture,
} from './textures.js';
import { SLOT_TO_KEY_LABEL } from '../input/inputController.js';

// Core dimensions carefully tuned to match the sleek metallic proportions in the reference image
export const PIANO_METRICS = Object.freeze({
  keyPitch: 0.72,
  whiteWidth: 0.674,
  whiteHeight: 0.42,
  whiteLength: 3.55,
  blackWidth: 0.415,
  blackHeight: 0.34,
  blackLength: 2.2,
  keyRearZ: -1.78,
  whiteTopY: 0.42,
  cheekWidth: 0.76,
  cheekInnerGap: 0.28, // Gives outer A# and C# keys generous symmetrical clearance past beveled chrome trim
});

/**
 * Rounded rectangular white key extruded along +Z from z=0 (rear pivot) to z=length (front edge).
 */
function createWhiteKeyGeometry(width, height, length) {
  const bevel = 0.026;
  const shape = new THREE.Shape();
  const hw = width / 2 - bevel;
  const hh = height / 2 - bevel;
  const r = 0.022;

  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.1, length - bevel * 2),
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 8,
    curveSegments: 16,
  });

  // Align rear face to z=0 and bottom face to y=0
  geo.translate(0, height / 2, bevel);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Classic sculpted piano black key with sloped front profile and glossy chamfered bevels.
 * Extruded sideways in X, then rotated so its length runs along +Z from z=0 to z=length.
 */
function createBlackKeyGeometry(width, height, length) {
  const bevel = 0.028;
  const innerW = width - bevel * 2;
  const h = height;
  const slopeRun = 0.34;

  // Profile in (z, y) coordinates; we extrude along X then center on X=0
  const profile = new THREE.Shape();
  profile.moveTo(0, 0);
  profile.lineTo(length, 0);
  profile.lineTo(length - slopeRun, h);
  profile.lineTo(0, h);
  profile.closePath();

  const geo = new THREE.ExtrudeGeometry(profile, {
    depth: innerW,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel * 0.85,
    bevelSegments: 8,
    curveSegments: 12,
  });

  // Rotate so shape's X axis maps to world +Z and extrude depth maps to world X
  geo.rotateY(-Math.PI / 2);
  // After rotateY(-PI/2): original X -> +Z, original Z -> -X
  geo.translate(innerW / 2, 0, 0);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Arched sculpted metallic side cheek geometry matching the rounded industrial silhouette.
 */
function createSideCheekGeometry(thickness) {
  // Profile in (x=Z-forward, y=height)
  const s = new THREE.Shape();
  s.moveTo(-2.36, -0.34);
  s.lineTo(2.14, -0.34);
  s.quadraticCurveTo(2.58, -0.34, 2.58, 0.08);
  s.bezierCurveTo(2.58, 0.66, 1.98, 1.12, 0.86, 1.24);
  s.lineTo(-1.32, 1.28);
  s.bezierCurveTo(-2.14, 1.28, -2.56, 0.86, -2.56, 0.16);
  s.quadraticCurveTo(-2.56, -0.34, -2.36, -0.34);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.1,
    bevelSize: 0.065,
    bevelSegments: 12,
    curveSegments: 48,
  });

  geo.rotateY(-Math.PI / 2);
  geo.translate(thickness / 2, 0, 0);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Chrome accent ribbon arching over the front-to-back contour of each side cheek.
 */
function createCheekChromeTrimGeometry(thickness) {
  const s = new THREE.Shape();
  s.moveTo(-2.32, -0.22);
  s.lineTo(2.08, -0.22);
  s.quadraticCurveTo(2.48, -0.22, 2.48, 0.12);
  s.bezierCurveTo(2.48, 0.62, 1.9, 1.04, 0.82, 1.16);
  s.lineTo(-1.26, 1.19);
  s.bezierCurveTo(-2.04, 1.19, -2.46, 0.8, -2.46, 0.18);
  s.quadraticCurveTo(-2.46, -0.22, -2.32, -0.22);

  // Inner cutout leaves a crisp gleaming chrome ridge ring
  const hole = new THREE.Path();
  hole.moveTo(-2.16, -0.1);
  hole.lineTo(1.94, -0.1);
  hole.quadraticCurveTo(2.3, -0.1, 2.3, 0.16);
  hole.bezierCurveTo(2.3, 0.56, 1.78, 0.92, 0.78, 1.04);
  hole.lineTo(-1.2, 1.06);
  hole.bezierCurveTo(-1.9, 1.06, -2.28, 0.72, -2.28, 0.2);
  hole.quadraticCurveTo(-2.28, -0.1, -2.16, -0.1);
  s.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.015,
    bevelSegments: 6,
    curveSegments: 48,
  });

  geo.rotateY(-Math.PI / 2);
  geo.translate(thickness / 2, 0, 0);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Rounded bar geometry for the front lip and upper metallic fallboard rail.
 */
function createRoundedBarGeometry(width, height, depth, radius = 0.08) {
  const s = new THREE.Shape();
  const hh = height / 2;
  const hd = depth / 2;
  const r = Math.min(radius, hh - 0.01, hd - 0.01);

  s.moveTo(-hd + r, -hh);
  s.lineTo(hd - r, -hh);
  s.quadraticCurveTo(hd, -hh, hd, -hh + r);
  s.lineTo(hd, hh - r);
  s.quadraticCurveTo(hd, hh, hd - r, hh);
  s.lineTo(-hd + r, hh);
  s.quadraticCurveTo(-hd, hh, -hd, hh - r);
  s.lineTo(-hd, -hh + r);
  s.quadraticCurveTo(-hd, -hh, -hd + r, -hh);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: width,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.025,
    bevelSegments: 8,
    curveSegments: 24,
  });

  geo.rotateY(-Math.PI / 2);
  geo.translate(width / 2, 0, 0);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Build the complete 3D Virtual Sitar Piano assembly.
 *
 * Returns:
 *   {
 *     group,
 *     keys,           // Array of 28 interactive key descriptors with meshes, pivot groups, glow sprites
 *     keyHitMeshes,   // Flat list of meshes tagged with userData.keySlot for raycasting
 *     octaveButtons,  // { prev: { group, hitMesh, mat, haloMat, baseScale }, next: ... }
 *     buttonHitMeshes,
 *     metrics,
 *   }
 */
export function buildPianoModel() {
  const group = new THREE.Group();
  group.name = 'virtual-sitar-piano';

  const layout = buildKeyLayout();
  const {
    keyPitch,
    whiteWidth,
    whiteHeight,
    whiteLength,
    blackWidth,
    blackHeight,
    blackLength,
    keyRearZ,
    whiteTopY,
    cheekWidth,
    cheekInnerGap,
  } = PIANO_METRICS;

  // Compute symmetrical inner keybed span including both extended outer black keys (A# and C#)
  let minKeyEdge = Infinity;
  let maxKeyEdge = -Infinity;
  for (const k of layout.keys) {
    const x = k.xUnit * keyPitch;
    const hw = (k.isBlack ? blackWidth : whiteWidth) / 2;
    minKeyEdge = Math.min(minKeyEdge, x - hw);
    maxKeyEdge = Math.max(maxKeyEdge, x + hw);
  }
  const innerHalfW = Math.max(Math.abs(minKeyEdge), Math.abs(maxKeyEdge)) + cheekInnerGap;
  const innerSpanW = innerHalfW * 2;
  const cheekCenterX = innerHalfW + cheekWidth / 2;

  // Shared high-craft PBR materials
  const { colorMap: metalColor, roughnessMap: metalRough } = createBrushedMetalTextures();
  const glowTex = createGlowTexture();

  const gunmetalMat = new THREE.MeshStandardMaterial({
    color: 0x3b404a,
    map: metalColor,
    roughnessMap: metalRough,
    metalness: 0.9,
    roughness: 0.28,
  });

  const darkChassisMat = new THREE.MeshStandardMaterial({
    color: 0x16181d,
    metalness: 0.82,
    roughness: 0.34,
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe6ecf4,
    metalness: 0.98,
    roughness: 0.08,
  });

  const rubberFootMat = new THREE.MeshStandardMaterial({
    color: 0x181a1f,
    metalness: 0.52,
    roughness: 0.42,
  });

  // --- Base Chassis & Keybed ---
  const basePlate = new THREE.Mesh(
    createRoundedBarGeometry(innerSpanW + cheekWidth * 2 - 0.14, 0.36, 4.92, 0.14),
    darkChassisMat
  );
  basePlate.position.set(0, -0.18, -0.02);
  basePlate.receiveShadow = true;
  basePlate.castShadow = true;
  group.add(basePlate);

  // Dark recessed keybed floor right beneath the keys for authentic thin gaps and deep shadows
  const keybedFloor = new THREE.Mesh(
    new THREE.BoxGeometry(innerSpanW + 0.08, 0.12, 3.85),
    new THREE.MeshStandardMaterial({ color: 0x050608, roughness: 0.65, metalness: 0.25 })
  );
  keybedFloor.position.set(0, -0.02, 0.02);
  keybedFloor.receiveShadow = true;
  group.add(keybedFloor);

  // Sleek front metallic lip bar
  const frontLip = new THREE.Mesh(
    createRoundedBarGeometry(innerSpanW + 0.26, 0.36, 0.58, 0.12),
    gunmetalMat
  );
  frontLip.position.set(0, -0.06, 2.08);
  frontLip.receiveShadow = true;
  frontLip.castShadow = true;
  group.add(frontLip);

  // Polished chrome front lip highlight strip
  const frontChromeStrip = new THREE.Mesh(
    createRoundedBarGeometry(innerSpanW + 0.18, 0.065, 0.1, 0.028),
    chromeMat
  );
  frontChromeStrip.position.set(0, 0.125, 1.88);
  group.add(frontChromeStrip);

  // Lower subtle chrome edge trim along very front skirt
  const lowerChromeSkirt = new THREE.Mesh(
    createRoundedBarGeometry(innerSpanW + 0.22, 0.055, 0.08, 0.024),
    chromeMat
  );
  lowerChromeSkirt.position.set(0, -0.22, 2.38);
  group.add(lowerChromeSkirt);

  // Rear tall metallic fallboard housing (above rear key pivots)
  const fallboard = new THREE.Mesh(
    createRoundedBarGeometry(innerSpanW + 0.26, 1.05, 0.86, 0.2),
    gunmetalMat
  );
  fallboard.position.set(0, 0.72, -2.08);
  fallboard.castShadow = true;
  fallboard.receiveShadow = true;
  group.add(fallboard);

  // Crisp polished chrome upper rail running right above the keys (distinctive in reference image)
  const upperChromeBar = new THREE.Mesh(
    createRoundedBarGeometry(innerSpanW + 0.12, 0.11, 0.22, 0.05),
    chromeMat
  );
  upperChromeBar.position.set(0, 1.24, -1.78);
  group.add(upperChromeBar);

  // Thin dark felt strip subtly peeking along the keyback seam
  const rearFeltStrip = new THREE.Mesh(
    new THREE.BoxGeometry(innerSpanW, 0.055, 0.09),
    new THREE.MeshStandardMaterial({ color: 0x0d0b0c, roughness: 0.92, metalness: 0.05 })
  );
  rearFeltStrip.position.set(0, whiteTopY + 0.015, -1.63);
  group.add(rearFeltStrip);

  // Subtle metallic lower bezel under the keys
  const innerFrontShadowBar = new THREE.Mesh(
    new THREE.BoxGeometry(innerSpanW + 0.04, 0.14, 0.12),
    new THREE.MeshStandardMaterial({ color: 0x0a0b0e, roughness: 0.4, metalness: 0.7 })
  );
  innerFrontShadowBar.position.set(0, -0.02, 1.82);
  group.add(innerFrontShadowBar);

  // --- Sculpted Curved Metallic Side Cheeks (Left & Right) ---
  const cheekGeo = createSideCheekGeometry(cheekWidth);
  const cheekTrimGeo = createCheekChromeTrimGeometry(0.055);

  const leftCheek = new THREE.Mesh(cheekGeo, gunmetalMat);
  leftCheek.position.set(-cheekCenterX, 0, 0);
  leftCheek.castShadow = true;
  leftCheek.receiveShadow = true;
  group.add(leftCheek);

  const rightCheek = new THREE.Mesh(cheekGeo, gunmetalMat);
  rightCheek.position.set(cheekCenterX, 0, 0);
  rightCheek.castShadow = true;
  rightCheek.receiveShadow = true;
  group.add(rightCheek);

  // Chrome rim strips flanking both inner and outer edges of each cheek
  const trimOffsets = [
    -cheekCenterX - cheekWidth / 2 - 0.045,
    -cheekCenterX + cheekWidth / 2 + 0.045,
    cheekCenterX - cheekWidth / 2 - 0.045,
    cheekCenterX + cheekWidth / 2 + 0.045,
  ];
  for (const tx of trimOffsets) {
    const trim = new THREE.Mesh(cheekTrimGeo, chromeMat);
    trim.position.set(tx, 0, 0);
    group.add(trim);
  }

  // --- Dark Cylindrical Metallic Feet beneath corners ---
  const footGeo = new THREE.CylinderGeometry(0.46, 0.52, 0.24, 64);
  const footPositions = [
    [-cheekCenterX + 0.04, -0.46, 1.92],
    [cheekCenterX - 0.04, -0.46, 1.92],
    [-cheekCenterX + 0.04, -0.46, -1.9],
    [cheekCenterX - 0.04, -0.46, -1.9],
  ];
  for (const [fx, fy, fz] of footPositions) {
    const foot = new THREE.Mesh(footGeo, rubberFootMat);
    foot.position.set(fx, fy, fz);
    foot.receiveShadow = true;
    group.add(foot);

    const footRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.49, 0.025, 24, 64),
      chromeMat
    );
    footRim.rotation.x = Math.PI / 2;
    footRim.position.set(fx, fy - 0.02, fz);
    group.add(footRim);
  }

  // --- Embedded Circular Glowing Octave Navigation Buttons (< and >) ---
  function createCheekButton(side) {
    const isPrev = side === 'prev';
    const sign = isPrev ? -1 : 1;
    const btnGroup = new THREE.Group();
    btnGroup.name = isPrev ? 'octave-prev-button' : 'octave-next-button';

    // Positioned flush on the curved front-upper arch of each metallic side cheek
    // (Exact Bézier surface point near t=0.45 is z=2.22, y=0.77, outward slope angle ~0.88 rad)
    btnGroup.position.set(sign * cheekCenterX, 0.83, 2.28);
    btnGroup.rotation.x = -0.86;
    btnGroup.rotation.y = sign * 0.16;

    // Beveled metallic outer collar ring
    const bezel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.4, 0.14, 72),
      new THREE.MeshStandardMaterial({
        color: 0x1b1d23,
        metalness: 0.92,
        roughness: 0.22,
      })
    );
    bezel.rotation.x = Math.PI / 2;
    btnGroup.add(bezel);

    // Thin chrome bezel lip
    const chromeRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.365, 0.022, 32, 84),
      chromeMat
    );
    chromeRing.position.z = 0.055;
    btnGroup.add(chromeRing);

    // Face disc with glowing chevron texture
    const faceTex = createOctaveButtonTexture(side);
    const faceMat = new THREE.MeshBasicMaterial({
      map: faceTex,
      transparent: true,
      color: 0xffffff,
    });
    const faceDisc = new THREE.Mesh(new THREE.CircleGeometry(0.34, 72), faceMat);
    faceDisc.position.z = 0.074;
    faceDisc.userData.octaveAction = side;
    btnGroup.add(faceDisc);

    // Subtle additive warm amber halo around button
    const haloMat = new THREE.SpriteMaterial({
      map: glowTex,
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const halo = new THREE.Sprite(haloMat);
    halo.scale.set(1.18, 1.18, 1);
    halo.position.z = 0.1;
    btnGroup.add(halo);

    // Larger invisible hit cylinder for effortless mouse/touch tapping
    const hitMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.46, 0.24, 48),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitMesh.rotation.x = Math.PI / 2;
    hitMesh.position.z = 0.08;
    hitMesh.userData.octaveAction = side;
    btnGroup.add(hitMesh);

    group.add(btnGroup);
    return {
      group: btnGroup,
      hitMesh,
      faceDisc,
      faceMat,
      haloMat,
      baseZ: btnGroup.position.z,
      baseY: btnGroup.position.y,
      pressAnim: 0,
      hoverAnim: 0,
      disabled: false,
    };
  }

  const prevBtn = createCheekButton('prev');
  const nextBtn = createCheekButton('next');

  // --- 28 Individual Interactive Piano Keys ---
  const whiteGeo = createWhiteKeyGeometry(whiteWidth, whiteHeight, whiteLength);
  const blackGeo = createBlackKeyGeometry(blackWidth, blackHeight, blackLength);

  const keyEntries = [];
  const keyHitMeshes = [];

  for (const k of layout.keys) {
    const worldX = k.xUnit * keyPitch;
    const pivot = new THREE.Group();
    pivot.name = `key-slot-${k.slotIndex}-${k.noteBase}`;

    if (!k.isBlack) {
      pivot.position.set(worldX, 0.02, keyRearZ);

      const mat = new THREE.MeshPhysicalMaterial({
        color: 0xf4f3ef,
        emissive: new THREE.Color(0xffaa28),
        emissiveIntensity: 0,
        roughness: 0.11,
        metalness: 0.02,
        clearcoat: 0.96,
        clearcoatRoughness: 0.055,
        reflectivity: 0.92,
      });

      const mesh = new THREE.Mesh(whiteGeo, mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData.keySlot = k.slotIndex;
      pivot.add(mesh);

      // Soft warm golden glow overlay resting just over the key surface when pressed
      const glowMat = new THREE.SpriteMaterial({
        map: glowTex,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const glowSprite = new THREE.Sprite(glowMat);
      glowSprite.position.set(0, whiteHeight + 0.14, whiteLength * 0.56);
      glowSprite.scale.set(2.35, 2.35, 1);
      pivot.add(glowSprite);

      // Contact inner-seam glow plane illuminating the pressed key bed
      const seamGlowMat = new THREE.MeshBasicMaterial({
        map: glowTex,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const seamGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.65, 2.9), seamGlowMat);
      seamGlow.rotation.x = -Math.PI / 2;
      seamGlow.position.set(0, whiteHeight + 0.015, whiteLength * 0.52);
      pivot.add(seamGlow);

      // Crisp PC keyboard label stamped cleanly near front top surface of the white key
      const keyLabel = SLOT_TO_KEY_LABEL[k.slotIndex] || '';
      const labelTex = createKeyLabelTexture(keyLabel, false);
      const labelMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(0.42, 0.42),
        new THREE.MeshBasicMaterial({
          map: labelTex,
          transparent: true,
          depthWrite: false,
        })
      );
      labelMesh.rotation.x = -Math.PI / 2;
      labelMesh.position.set(0, whiteHeight + 0.008, whiteLength * 0.82);
      labelMesh.userData.keyLabel = keyLabel;
      pivot.add(labelMesh);

      group.add(pivot);
      keyHitMeshes.push(mesh);

      keyEntries.push({
        ...k,
        keyLabel,
        worldX,
        worldZ: keyRearZ + whiteLength * 0.62,
        worldTopY: whiteTopY + 0.05,
        pivot,
        mesh,
        mat,
        glowMat,
        seamGlowMat,
        maxAngle: 0.064, // ~3.7 degrees realistic key dip
        pressed: false,
        angle: 0,
        glow: 0,
        hover: 0,
      });
    } else {
      // Black key rests elevated above the white key rear plane
      pivot.position.set(worldX, whiteTopY - 0.02, keyRearZ - 0.02);

      const mat = new THREE.MeshPhysicalMaterial({
        color: 0x111317,
        emissive: new THREE.Color(0xff9f1e),
        emissiveIntensity: 0,
        roughness: 0.09,
        metalness: 0.24,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
        reflectivity: 0.96,
      });

      const mesh = new THREE.Mesh(blackGeo, mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData.keySlot = k.slotIndex;
      pivot.add(mesh);

      // Soft warm golden halo glowing around the active black key and spilling onto neighbors
      const glowMat = new THREE.SpriteMaterial({
        map: glowTex,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const glowSprite = new THREE.Sprite(glowMat);
      glowSprite.position.set(0, blackHeight + 0.12, blackLength * 0.72);
      glowSprite.scale.set(2.5, 2.25, 1);
      pivot.add(glowSprite);

      // Base spill plane right where the black key meets the white keys
      const seamGlowMat = new THREE.MeshBasicMaterial({
        map: glowTex,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const seamGlow = new THREE.Mesh(new THREE.PlaneGeometry(2.15, 2.65), seamGlowMat);
      seamGlow.rotation.x = -Math.PI / 2;
      seamGlow.position.set(0, 0.035, blackLength * 0.68);
      pivot.add(seamGlow);

      // Crisp PC keyboard label stamped cleanly near front top surface of the black key
      const keyLabel = SLOT_TO_KEY_LABEL[k.slotIndex] || '';
      const labelTex = createKeyLabelTexture(keyLabel, true);
      const labelMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(0.28, 0.28),
        new THREE.MeshBasicMaterial({
          map: labelTex,
          transparent: true,
          depthWrite: false,
        })
      );
      labelMesh.rotation.x = -Math.PI / 2;
      labelMesh.position.set(0, blackHeight + 0.025, blackLength - 0.56);
      labelMesh.userData.keyLabel = keyLabel;
      pivot.add(labelMesh);

      group.add(pivot);
      keyHitMeshes.push(mesh);

      keyEntries.push({
        ...k,
        keyLabel,
        worldX,
        worldZ: keyRearZ + blackLength * 0.66,
        worldTopY: whiteTopY + blackHeight + 0.02,
        pivot,
        mesh,
        mat,
        glowMat,
        seamGlowMat,
        maxAngle: 0.072, // ~4.1 degrees
        pressed: false,
        angle: 0,
        glow: 0,
        hover: 0,
      });
    }
  }

  return {
    group,
    keys: keyEntries,
    keyHitMeshes,
    octaveButtons: { prev: prevBtn, next: nextBtn },
    buttonHitMeshes: [prevBtn.hitMesh, prevBtn.faceDisc, nextBtn.hitMesh, nextBtn.faceDisc],
    metrics: {
      ...PIANO_METRICS,
      innerHalfW,
      totalWidth: (cheekCenterX + cheekWidth / 2) * 2,
    },
  };
}
