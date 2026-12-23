import { VoiceRecorderEngine } from '../../audio/voiceRecorder.js';

const NOTE_GLYPHS = ['♪', '♫', '♩'];

/**
 * Minimal, mic-only upside-down studio condenser microphone component.
 * No surrounding box, controls, or text. Click/tap the mic to toggle live
 * voice-reactive glow, concentric ripples, and subtle floating musical notes.
 */
export class VoiceStudioMic {
  constructor(container, callbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;
    this.boundHandlers = [];
    this.rafId = null;
    this.smoothedRms = 0;
    this.lastRippleAt = 0;
    this.lastNoteAt = 0;
    this.noteCounter = 0;
    this.timers = new Set();
    this.activeNotes = new Set();
    this.isListening = false;

    this.recorder = new VoiceRecorderEngine({
      onStateChange: (info) => {
        if (info.state === 'recording') {
          this.isListening = true;
          this._startLoop();
        } else {
          this.isListening = false;
        }
        this.callbacks.onStateChange?.(info);
      },
      onError: (msg) => {
        this.callbacks.onError?.(msg);
      },
      onRecordingReady: (payload) => {
        this.callbacks.onRecordingReady?.(payload);
      },
    });

    this._render();
    this._bindEvents();
  }

  _buildMicSvg() {
    return `
      <svg class="studio-mic-svg" viewBox="0 0 460 410" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="micSilverGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#3c3f44" />
            <stop offset="14%" stop-color="#cfd5dc" />
            <stop offset="28%" stop-color="#8b929a" />
            <stop offset="46%" stop-color="#f2f5f8" />
            <stop offset="62%" stop-color="#5d636a" />
            <stop offset="80%" stop-color="#c3cbd4" />
            <stop offset="93%" stop-color="#484d54" />
            <stop offset="100%" stop-color="#272a2e" />
          </linearGradient>

          <linearGradient id="micCopperGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#4c2814" />
            <stop offset="18%" stop-color="#d48956" />
            <stop offset="36%" stop-color="#8d4c26" />
            <stop offset="52%" stop-color="#f1b67a" />
            <stop offset="70%" stop-color="#9e5930" />
            <stop offset="88%" stop-color="#c97d4b" />
            <stop offset="100%" stop-color="#3d1e0e" />
          </linearGradient>

          <linearGradient id="matteBlackGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#11100f" />
            <stop offset="28%" stop-color="#3a3632" />
            <stop offset="58%" stop-color="#1e1c1a" />
            <stop offset="86%" stop-color="#2f2b28" />
            <stop offset="100%" stop-color="#0d0c0b" />
          </linearGradient>

          <linearGradient id="grilleShadeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#121110" stop-opacity="0.82" />
            <stop offset="20%" stop-color="#d9dfe5" stop-opacity="0.22" />
            <stop offset="44%" stop-color="#ffffff" stop-opacity="0.34" />
            <stop offset="68%" stop-color="#3b3632" stop-opacity="0.35" />
            <stop offset="88%" stop-color="#e7b75c" stop-opacity="0.18" />
            <stop offset="100%" stop-color="#0f0e0d" stop-opacity="0.85" />
          </linearGradient>

          <radialGradient id="goldCapsuleGrad" cx="46%" cy="44%" r="54%">
            <stop offset="0%" stop-color="#f6d58c" stop-opacity="0.9" />
            <stop offset="55%" stop-color="#c48a3f" stop-opacity="0.72" />
            <stop offset="100%" stop-color="#5a3818" stop-opacity="0.2" />
          </radialGradient>

          <pattern id="micMeshPattern" width="8" height="8" patternUnits="userSpaceOnUse">
            <path d="M0,4 L4,0 L8,4 L4,8 Z" fill="none" stroke="#c8d0d8" stroke-width="0.9" opacity="0.72" />
            <path d="M0,0 L8,8 M8,0 L0,8" fill="none" stroke="#222529" stroke-width="0.75" opacity="0.58" />
          </pattern>

          <pattern id="popFilterMesh" width="5" height="5" patternUnits="userSpaceOnUse">
            <path d="M0,2.5 L5,2.5 M2.5,0 L2.5,5" stroke="#3b3835" stroke-width="0.55" opacity="0.52" />
          </pattern>

          <clipPath id="grilleClip">
            <path d="M196,232 L264,232 L264,296 A34,36 0 0,1 196,296 Z" />
          </clipPath>
        </defs>

        <!-- Studio boom stand arm entering from upper right -->
        <g>
          <path d="M466,46 L264,86" stroke="#181614" stroke-width="18" stroke-linecap="round" />
          <path d="M466,42 L264,82" stroke="#47423d" stroke-width="4" stroke-linecap="round" opacity="0.6" />
          <rect x="242" y="72" width="32" height="24" rx="6" fill="url(#matteBlackGrad)" stroke="#4c4640" stroke-width="1" />
          <circle cx="258" cy="84" r="6" fill="url(#micCopperGrad)" stroke="#24150d" stroke-width="1" />
          <line x1="254" y1="84" x2="262" y2="84" stroke="#23140c" stroke-width="1.4" />
        </g>

        <!-- Braided XLR cable exiting top of upside-down condenser mic -->
        <g fill="none" stroke-linecap="round">
          <path d="M230,96 C230,44 274,26 322,38 C362,48 378,76 410,64 C432,56 446,44 468,46" stroke="#0d0c0b" stroke-width="8.5" />
          <path d="M230,96 C230,44 274,26 322,38 C362,48 378,76 410,64 C432,56 446,44 468,46" stroke="#36322e" stroke-width="2.2" stroke-dasharray="5 5" opacity="0.72" />
        </g>

        <!-- Shock mount yoke bracket -->
        <g>
          <path d="M258,92 L258,128 C294,132 308,154 308,184" fill="none" stroke="url(#matteBlackGrad)" stroke-width="10" stroke-linecap="round" />
          <path d="M258,118 L184,126 C158,132 152,154 152,184" fill="none" stroke="url(#matteBlackGrad)" stroke-width="8.5" stroke-linecap="round" />
          <rect x="306" y="172" width="14" height="24" rx="4" fill="url(#matteBlackGrad)" stroke="#4c4640" stroke-width="0.9" />
          <rect x="310" y="176" width="6" height="16" rx="2" fill="url(#micCopperGrad)" opacity="0.85" />
        </g>

        <!-- Rear half of black suspension shock mount cage -->
        <g opacity="0.96">
          <ellipse cx="230" cy="150" rx="76" ry="15" fill="none" stroke="#181615" stroke-width="9" />
          <ellipse cx="230" cy="206" rx="78" ry="16" fill="none" stroke="#171513" stroke-width="9" />
          <path d="M168,154 L196,174 M292,154 L264,174 M172,202 L198,182 M288,202 L262,182" stroke="#2c2926" stroke-width="2.8" stroke-linecap="round" />
        </g>

        <!-- Gooseneck clamp arm for pop filter -->
        <g fill="none" stroke-linecap="round">
          <path d="M166,136 C112,130 92,186 106,238 C114,268 124,282 138,286" stroke="#121110" stroke-width="11" />
          <path d="M166,136 C112,130 92,186 106,238 C114,268 124,282 138,286" stroke="#47423d" stroke-width="3.2" stroke-dasharray="3 4" opacity="0.72" />
        </g>

        <!-- Upside-down XLR Connector Boot at top -->
        <g>
          <rect x="218" y="88" width="24" height="14" rx="4" fill="url(#matteBlackGrad)" stroke="#4c4640" stroke-width="0.9" />
          <rect x="223" y="76" width="14" height="14" rx="3" fill="url(#micCopperGrad)" stroke="#24150d" stroke-width="0.8" />
          <rect x="226" y="71" width="8" height="7" rx="2" fill="#2c2926" />
        </g>

        <!-- Upside-down Condenser Microphone Body (Silver + Copper) -->
        <g>
          <path d="M202,102 L258,102 L264,118 L196,118 Z" fill="url(#micSilverGrad)" stroke="#2b2e33" stroke-width="0.9" />
          <rect x="196" y="118" width="68" height="62" fill="url(#micSilverGrad)" stroke="#2b2e33" stroke-width="0.9" />
          <line x1="196" y1="138" x2="264" y2="138" stroke="#2c3035" stroke-width="1.2" opacity="0.65" />
          <rect x="195" y="176" width="70" height="44" fill="url(#micCopperGrad)" stroke="#2f190c" stroke-width="0.9" />
          <rect x="221" y="150" width="18" height="9" rx="3" fill="#1e1c1a" stroke="#5c6268" stroke-width="0.8" />
          <rect x="225" y="152" width="7" height="5" rx="1.5" fill="url(#micCopperGrad)" />
          <rect x="192" y="218" width="76" height="16" rx="5" fill="url(#micCopperGrad)" stroke="#2b170b" stroke-width="1" />
          <line x1="194" y1="223" x2="266" y2="223" stroke="#fff1d6" stroke-width="1" opacity="0.48" />
          <rect x="206" y="118" width="5" height="98" fill="#ffffff" opacity="0.22" />
        </g>

        <!-- Downward-facing metallic mesh grille & gold capsule -->
        <g>
          <g clip-path="url(#grilleClip)">
            <path d="M196,232 L264,232 L264,296 A34,36 0 0,1 196,296 Z" fill="#1b1816" />
            <ellipse cx="230" cy="276" rx="21" ry="24" fill="url(#goldCapsuleGrad)" />
            <ellipse cx="230" cy="276" rx="16" ry="18" fill="none" stroke="#f6d58c" stroke-width="0.9" opacity="0.55" />
            <rect x="194" y="232" width="72" height="106" fill="url(#micMeshPattern)" />
            <rect x="194" y="232" width="72" height="106" fill="url(#grilleShadeGrad)" />
            <rect x="195" y="232" width="5" height="82" fill="url(#micSilverGrad)" opacity="0.88" />
            <rect x="260" y="232" width="5" height="82" fill="url(#micSilverGrad)" opacity="0.88" />
          </g>
          <path d="M196,232 L264,232 L264,296 A34,36 0 0,1 196,296 Z" fill="none" stroke="#8b929a" stroke-width="1.4" opacity="0.82" />
          <path d="M214,326 A16,6 0 0,0 246,326" fill="url(#micCopperGrad)" stroke="#2b170b" stroke-width="0.8" opacity="0.9" />
        </g>

        <!-- Front half of black suspension shock mount cage -->
        <g>
          <path d="M154,150 A76,15 0 0,0 306,150" fill="none" stroke="url(#matteBlackGrad)" stroke-width="9.5" stroke-linecap="round" />
          <path d="M154,150 A76,15 0 0,0 306,150" fill="none" stroke="#57514b" stroke-width="1.2" opacity="0.5" />
          <path d="M152,206 A78,16 0 0,0 308,206" fill="none" stroke="url(#matteBlackGrad)" stroke-width="10" stroke-linecap="round" />
          <path d="M152,206 A78,16 0 0,0 308,206" fill="none" stroke="#625a52" stroke-width="1.2" opacity="0.45" />
          <line x1="158" y1="152" x2="156" y2="206" stroke="url(#matteBlackGrad)" stroke-width="8" stroke-linecap="round" />
          <line x1="302" y1="152" x2="304" y2="206" stroke="url(#matteBlackGrad)" stroke-width="8" stroke-linecap="round" />
          <path d="M160,154 L196,204 M300,154 L264,204 M160,204 L196,154 M300,204 L264,154" stroke="#3c3733" stroke-width="2.7" stroke-linecap="round" />
          <circle cx="158" cy="153" r="2.6" fill="#e7b75c" opacity="0.82" />
          <circle cx="302" cy="153" r="2.6" fill="#e7b75c" opacity="0.82" />
          <circle cx="157" cy="205" r="2.6" fill="#e7b75c" opacity="0.82" />
          <circle cx="303" cy="205" r="2.6" fill="#e7b75c" opacity="0.82" />
        </g>

        <!-- Circular black pop filter positioned in front of the downward-facing grille -->
        <g>
          <ellipse cx="182" cy="288" rx="46" ry="52" fill="#0d0c0b" fill-opacity="0.72" />
          <ellipse cx="182" cy="288" rx="46" ry="52" fill="url(#popFilterMesh)" />
          <ellipse cx="182" cy="288" rx="46" ry="52" fill="none" stroke="#181614" stroke-width="7.5" />
          <ellipse cx="182" cy="288" rx="48.5" ry="54.5" fill="none" stroke="#5c534a" stroke-width="1.4" opacity="0.7" />
          <path d="M214,248 A46,52 0 0,1 224,308" fill="none" stroke="#e7b75c" stroke-width="1.4" opacity="0.34" />
        </g>
      </svg>
    `;
  }

  _render() {
    this.container.innerHTML = `
      <div class="mic-stage" data-role="mic-stage" role="button" tabindex="0" aria-label="Microphone">
        <div class="mic-glow" aria-hidden="true"></div>
        <div class="mic-ripple-layer" data-role="ripple-layer" aria-hidden="true"></div>
        <div class="mic-note-layer" data-role="note-layer" aria-hidden="true"></div>
        ${this._buildMicSvg()}
      </div>
    `;

    this.el = {
      micStage: this.container.querySelector('[data-role="mic-stage"]'),
      rippleLayer: this.container.querySelector('[data-role="ripple-layer"]'),
      noteLayer: this.container.querySelector('[data-role="note-layer"]'),
    };
  }

  _on(target, event, handler) {
    target.addEventListener(event, handler);
    this.boundHandlers.push(() => target.removeEventListener(event, handler));
  }

  _bindEvents() {
    const toggle = () => {
      if (this.recorder.state === 'requesting') return;
      if (this.recorder.state === 'recording' || this.recorder.state === 'paused') {
        this.recorder.stop();
      } else {
        this.callbacks.onBeforeStart?.();
        this.recorder.start();
      }
    };

    this._on(this.el.micStage, 'click', toggle);
    this._on(this.el.micStage, 'keydown', (e) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        toggle();
      }
    });
  }

  _schedule(fn, ms) {
    const id = window.setTimeout(() => {
      this.timers.delete(id);
      fn();
    }, ms);
    this.timers.add(id);
  }

  _startLoop() {
    if (this.rafId !== null) return;
    const tick = () => {
      const now = performance.now();
      const { rms } = this.recorder.readAnalysis();
      const attack = rms > this.smoothedRms ? 0.34 : 0.14;
      this.smoothedRms += (rms - this.smoothedRms) * attack;

      this.el.micStage.style.setProperty('--voice-level', this.smoothedRms.toFixed(3));

      if (this.smoothedRms > 0.14 && now - this.lastRippleAt > (this.smoothedRms > 0.36 ? 340 : 540)) {
        this.lastRippleAt = now;
        const ripple = document.createElement('span');
        ripple.className = 'mic-ripple';
        ripple.style.setProperty('--ripple-intensity', Math.min(1, this.smoothedRms * 1.4).toFixed(2));
        this.el.rippleLayer.appendChild(ripple);
        this._schedule(() => ripple.remove(), 1150);
      }

      if (this.smoothedRms > 0.22 && now - this.lastNoteAt > 680 && this.activeNotes.size < 10) {
        this.lastNoteAt = now;
        this.noteCounter += 1;
        const note = document.createElement('span');
        note.className = 'mic-note';
        note.textContent = NOTE_GLYPHS[this.noteCounter % NOTE_GLYPHS.length];
        const offsetX = (Math.random() - 0.5) * 90;
        note.style.left = `calc(50% + ${offsetX.toFixed(1)}px)`;
        note.style.top = '58%';
        note.style.setProperty('--dx', `${(offsetX * 0.65).toFixed(1)}px`);
        note.style.setProperty('--dy', `${(-(68 + Math.random() * 52)).toFixed(1)}px`);
        note.style.setProperty('--rot', `${((Math.random() - 0.5) * 26).toFixed(1)}deg`);
        this.el.noteLayer.appendChild(note);
        this.activeNotes.add(note);
        this._schedule(() => {
          note.remove();
          this.activeNotes.delete(note);
        }, 1450);
      }

      if (this.isListening || this.smoothedRms > 0.01) {
        this.rafId = window.requestAnimationFrame(tick);
      } else {
        this.smoothedRms = 0;
        this.el.micStage.style.setProperty('--voice-level', '0');
        this.rafId = null;
      }
    };
    this.rafId = window.requestAnimationFrame(tick);
  }

  dispose() {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    for (const id of this.timers) {
      window.clearTimeout(id);
    }
    this.timers.clear();
    for (const unbind of this.boundHandlers) {
      unbind();
    }
    this.boundHandlers = [];
    this.recorder.dispose();
  }
}
