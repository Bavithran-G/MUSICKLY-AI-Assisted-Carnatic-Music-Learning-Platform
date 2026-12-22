/**
 * Unified input controller:
 *  - Mouse & multi-touch raycasting against all 28 individual 3D keys
 *  - Smooth pointer drag-glissando across keys
 *  - Direct 3D clicking/tapping on curved side-cheek < and > octave buttons
 *  - Full 28-key computer keyboard layout (spatial dual-row pianist mapping)
 *  - Keyboard shortcuts for octave navigation (ArrowLeft / [ and ArrowRight / ])
 */

import * as THREE from 'three';

/**
 * Exact PC keyboard mapping covering all 28 piano keys (slots 0..27):
 *
 *  White piano keys (16, left -> right):
 *    A S D F G H J K L Z X C V B N M
 *
 *  Black piano keys (12, left -> right):
 *    Q W E R T Y U I O P [ ]
 */
export const KEYBOARD_CODE_TO_SLOT = Object.freeze({
  // Left extension (-2: A#, -1: B)
  KeyQ: 0,           // A# (black #1)
  KeyA: 1,           // B  (white #1)

  // First full octave (offsets 0..11 -> slots 2..13)
  KeyS: 2,           // C  (white #2)
  KeyW: 3,           // C# (black #2)
  KeyD: 4,           // D  (white #3)
  KeyE: 5,           // D# (black #3)
  KeyF: 6,           // E  (white #4)
  KeyG: 7,           // F  (white #5)
  KeyR: 8,           // F# (black #4)
  KeyH: 9,           // G  (white #6)
  KeyT: 10,          // G# (black #5)
  KeyJ: 11,          // A  (white #7)
  KeyY: 12,          // A# (black #6)
  KeyK: 13,          // B  (white #8)

  // Second full octave (offsets 12..23 -> slots 14..25)
  KeyL: 14,          // C  (white #9)
  KeyU: 15,          // C# (black #7)
  KeyZ: 16,          // D  (white #10)
  KeyI: 17,          // D# (black #8)
  KeyX: 18,          // E  (white #11)
  KeyC: 19,          // F  (white #12)
  KeyO: 20,          // F# (black #9)
  KeyV: 21,          // G  (white #13)
  KeyP: 22,          // G# (black #10)
  KeyB: 23,          // A  (white #14)
  BracketLeft: 24,   // A# (black #11)
  KeyN: 25,          // B  (white #15)

  // Right extension (offsets 24: C, 25: C# -> slots 26..27)
  KeyM: 26,          // C  (white #16)
  BracketRight: 27,  // C# (black #12)
});

/**
 * Human-readable PC keycap label for each piano slot (0..27).
 */
export const SLOT_TO_KEY_LABEL = Object.freeze([
  'Q', 'A',
  'S', 'W', 'D', 'E', 'F', 'G', 'R', 'H', 'T', 'J', 'Y', 'K',
  'L', 'U', 'Z', 'I', 'X', 'C', 'O', 'V', 'P', 'B', '[', 'N',
  'M', ']',
]);

export class InputController {
  constructor({ pianoScene, onKeyDown, onKeyUp, onOctaveShift, onOctaveSet, onFirstGesture }) {
    this.pianoScene = pianoScene;
    this.dom = pianoScene.domElement;
    this.onKeyDown = onKeyDown;
    this.onKeyUp = onKeyUp;
    this.onOctaveShift = onOctaveShift;
    this.onOctaveSet = onOctaveSet;
    this.onFirstGesture = onFirstGesture;

    this.raycaster = new THREE.Raycaster();
    this.pointerNDC = new THREE.Vector2();

    // Track active pointers (pointerId -> slotIndex) for multi-touch & drag glissando
    this.activePointers = new Map();
    // Track pointer currently scrubbing the 3D octave scrollbar
    this.scrollbarPointerId = null;
    // Track active keyboard codes (code -> slotIndex)
    this.activeKeyboardCodes = new Map();
    // Reference count per key slot so simultaneous mouse + keyboard presses release accurately
    this.slotPressCounts = new Int16Array(28);
    this.hoveredButton = null;
    this.hoveredScrollbar = false;

    this._bindEvents();
  }

  _bindEvents() {
    this._onPointerDown = (e) => this._handlePointerDown(e);
    this._onPointerMove = (e) => this._handlePointerMove(e);
    this._onPointerUp = (e) => this._handlePointerUp(e);
    this._onKeyDown = (e) => this._handleKeyDown(e);
    this._onKeyUp = (e) => this._handleKeyUp(e);
    this._onBlur = () => this.releaseAllInputs();
    this._onContextMenu = (e) => e.preventDefault();

    this.dom.addEventListener('pointerdown', this._onPointerDown);
    window.addEventListener('pointermove', this._onPointerMove);
    window.addEventListener('pointerup', this._onPointerUp);
    window.addEventListener('pointercancel', this._onPointerUp);
    this.dom.addEventListener('lostpointercapture', this._onPointerUp);
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    window.addEventListener('blur', this._onBlur);
    this.dom.addEventListener('contextmenu', this._onContextMenu);
  }

  _updateNDC(clientX, clientY) {
    const rect = this.dom.getBoundingClientRect();
    this.pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  }

  _raycastButton(clientX, clientY) {
    this._updateNDC(clientX, clientY);
    this.raycaster.setFromCamera(this.pointerNDC, this.pianoScene.camera);
    const hits = this.raycaster.intersectObjects(this.pianoScene.piano.buttonHitMeshes, false);
    if (hits.length > 0) {
      return hits[0].object.userData.octaveAction || null;
    }
    return null;
  }

  _raycastKey(clientX, clientY) {
    this._updateNDC(clientX, clientY);
    this.raycaster.setFromCamera(this.pointerNDC, this.pianoScene.camera);
    const hits = this.raycaster.intersectObjects(this.pianoScene.piano.keyHitMeshes, false);
    if (hits.length > 0) {
      const slot = hits[0].object.userData.keySlot;
      return typeof slot === 'number' ? slot : null;
    }
    return null;
  }

  _raycastScrollbar(clientX, clientY) {
    const sb = this.pianoScene.scrollbar;
    if (!sb) return null;
    this._updateNDC(clientX, clientY);
    this.raycaster.setFromCamera(this.pointerNDC, this.pianoScene.camera);
    const hits = this.raycaster.intersectObject(sb.hitMesh, false);
    if (hits.length > 0) {
      return sb.getOctaveAtWorldPoint(hits[0].point);
    }
    return null;
  }

  _handlePointerDown(e) {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    this.onFirstGesture?.();

    // Check high-poly 3D octave scrollbar track first
    const sbHit = this._raycastScrollbar(e.clientX, e.clientY);
    if (sbHit) {
      try {
        this.dom.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if unsupported
      }
      this.scrollbarPointerId = e.pointerId;
      this.pianoScene.scrollbar.setDragging(true);
      this.pianoScene.scrollbar.setDraggedX(sbHit.clampedX);
      this.onOctaveSet?.(sbHit.octave, { keepDragX: true });
      return;
    }

    // Check embedded 3D side-cheek octave buttons next
    const btnAction = this._raycastButton(e.clientX, e.clientY);
    if (btnAction) {
      this.onOctaveShift?.(btnAction);
      return;
    }

    const slot = this._raycastKey(e.clientX, e.clientY);
    if (slot !== null) {
      try {
        this.dom.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if unsupported
      }
      this.activePointers.set(e.pointerId, slot);
      this._pressSlot(slot, 0.9);
    }
  }

  _handlePointerMove(e) {
    // Handle smooth 3D octave scrollbar scrubbing
    if (this.scrollbarPointerId === e.pointerId) {
      const sb = this.pianoScene.scrollbar;
      if (sb) {
        const hit = this._raycastScrollbar(e.clientX, e.clientY);
        if (hit) {
          sb.setDraggedX(hit.clampedX);
          this.onOctaveSet?.(hit.octave, { keepDragX: true });
        }
      }
      this.dom.style.cursor = 'grabbing';
      return;
    }

    // Handle drag-glissando when pointer is actively pressed on the keyboard
    if (this.activePointers.has(e.pointerId)) {
      const prevSlot = this.activePointers.get(e.pointerId);
      const nextSlot = this._raycastKey(e.clientX, e.clientY);
      if (nextSlot !== prevSlot) {
        if (prevSlot !== null) this._releaseSlot(prevSlot);
        this.activePointers.set(e.pointerId, nextSlot);
        if (nextSlot !== null) this._pressSlot(nextSlot, 0.84);
      }
      return;
    }

    // Hover feedback for cursor over 3D scrollbar, octave buttons, or piano keys
    if (e.pointerType === 'mouse') {
      const sbHover = Boolean(this._raycastScrollbar(e.clientX, e.clientY));
      if (sbHover !== this.hoveredScrollbar) {
        this.hoveredScrollbar = sbHover;
        this.pianoScene.scrollbar?.setHovered(sbHover);
      }

      if (sbHover) {
        if (this.hoveredButton) {
          this.pianoScene.setOctaveButtonState(this.hoveredButton, { hover: false });
          this.hoveredButton = null;
        }
        this.dom.style.cursor = 'grab';
        return;
      }

      const btn = this._raycastButton(e.clientX, e.clientY);
      if (btn !== this.hoveredButton) {
        if (this.hoveredButton) {
          this.pianoScene.setOctaveButtonState(this.hoveredButton, { hover: false });
        }
        this.hoveredButton = btn;
        if (btn) {
          this.pianoScene.setOctaveButtonState(btn, { hover: true });
        }
      }

      if (btn) {
        this.dom.style.cursor = 'pointer';
      } else {
        const keyHover = this._raycastKey(e.clientX, e.clientY);
        this.dom.style.cursor = keyHover !== null ? 'pointer' : 'default';
      }
    }
  }

  _handlePointerUp(e) {
    if (this.scrollbarPointerId === e.pointerId) {
      this.scrollbarPointerId = null;
      const sb = this.pianoScene.scrollbar;
      if (sb) {
        sb.setDragging(false);
        sb.setBaseOctave(sb.baseOctave);
      }
      this.dom.style.cursor = 'grab';
      return;
    }

    if (!this.activePointers.has(e.pointerId)) return;
    const prevSlot = this.activePointers.get(e.pointerId);
    this.activePointers.delete(e.pointerId);
    if (prevSlot !== null) {
      this._releaseSlot(prevSlot);
    }
  }

  _handleKeyDown(e) {
    // Ignore all typing/type-ahead inside form controls (e.g., Tonic selector)
    const tag = e.target?.tagName;
    if (tag === 'SELECT' || tag === 'INPUT' || tag === 'TEXTAREA') {
      return;
    }

    if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;

    if (e.code === 'ArrowLeft') {
      e.preventDefault();
      this.onFirstGesture?.();
      this.onOctaveShift?.('prev');
      return;
    }

    if (e.code === 'ArrowRight') {
      e.preventDefault();
      this.onFirstGesture?.();
      this.onOctaveShift?.('next');
      return;
    }

    const slot = KEYBOARD_CODE_TO_SLOT[e.code];
    if (slot === undefined) return;
    e.preventDefault();
    this.onFirstGesture?.();

    if (!this.activeKeyboardCodes.has(e.code)) {
      this.activeKeyboardCodes.set(e.code, slot);
      this._pressSlot(slot, 0.9);
    }
  }

  _handleKeyUp(e) {
    if (!this.activeKeyboardCodes.has(e.code)) return;
    const slot = this.activeKeyboardCodes.get(e.code);
    this.activeKeyboardCodes.delete(e.code);
    this._releaseSlot(slot);
  }

  _pressSlot(slot, velocity) {
    const prev = this.slotPressCounts[slot];
    this.slotPressCounts[slot] = prev + 1;
    if (prev === 0) {
      this.onKeyDown?.(slot, velocity);
    }
  }

  _releaseSlot(slot) {
    const prev = this.slotPressCounts[slot];
    if (prev <= 0) return;
    this.slotPressCounts[slot] = prev - 1;
    if (prev - 1 === 0) {
      this.onKeyUp?.(slot);
    }
  }

  releaseAllInputs() {
    this.activePointers.clear();
    this.activeKeyboardCodes.clear();
    for (let slot = 0; slot < this.slotPressCounts.length; slot += 1) {
      if (this.slotPressCounts[slot] > 0) {
        this.slotPressCounts[slot] = 0;
        this.onKeyUp?.(slot);
      }
    }
  }

  dispose() {
    this.dom.removeEventListener('pointerdown', this._onPointerDown);
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
    window.removeEventListener('pointercancel', this._onPointerUp);
    this.dom.removeEventListener('lostpointercapture', this._onPointerUp);
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    window.removeEventListener('blur', this._onBlur);
    this.dom.removeEventListener('contextmenu', this._onContextMenu);
  }
}
