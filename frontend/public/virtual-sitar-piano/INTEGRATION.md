# Virtual Sitar Piano — Sharing & Integration Guide

Standalone 3D Virtual Sitar Piano (28 keys: 16 white + 12 black), high-poly 3D 88-key octave scrollbar, Web Audio sitar synthesizer, and plain-text Carnatic swara popup. Zero build step required — pure HTML/CSS/ES modules + Three.js (`0.170.0`).

---

## 1. How to Send This to Your Friend

Zip the folder:

```text
C:\Users\krishna\.gemini\antigravity\scratch\virtual-sitar-piano
```

Send the `.zip` file over Discord, Google Drive, WhatsApp, or email.

### Files inside the folder

```text
virtual-sitar-piano/
├── index.html                   # Standalone app shell & Three.js import map
├── styles.css                   # Layout, controls & plain Carnatic swara fade styles
├── INTEGRATION.md               # This guide
├── src/
│   ├── main.js                  # App bootstrap & window.__virtualSitarPiano API
│   ├── theory/
│   │   ├── musicTheory.js       # 28-key layout (offsets -2..25), MIDI/frequency math
│   │   └── carnaticSwara.js     # 12-semitone Carnatic swara mapper for any Sa tonic
│   ├── audio/
│   │   └── sitarEngine.js       # Standalone Web Audio sitar synthesizer (offline-ready)
│   ├── scene/
│   │   ├── textures.js          # Procedural brushed metal, note sprites, keycap labels
│   │   ├── pianoBuilder.js      # High-poly 3D metallic piano, cheeks, buttons, 28 keys
│   │   ├── octaveScrollbar3D.js # High-poly 3D 88-key octave scrollbar (A#0–C#8)
│   │   ├── particles.js         # Floating golden musical notes & spark particles
│   │   └── pianoScene.js        # Three.js renderer, studio lighting & animation loop
│   ├── input/
│   │   └── inputController.js   # Mouse, multi-touch, drag, scrollbar & QWERTY input
│   └── ui/
│       └── swaraPopup.js        # Plain borderless/glow-less Carnatic swara popup
└── tests/                       # Optional (safe to omit when integrating)
    ├── verify.py
    └── e2e_runner.html
```

---

## 2. How Your Friend Runs It Standalone

> **Important:** Do **not** double-click `index.html` directly (`file://` blocks ES module imports in browsers). Always serve it over HTTP.

```bash
cd virtual-sitar-piano
python -m http.server 8090
```

Then open **http://127.0.0.1:8090/** in Chrome, Edge, or Brave.

*(Alternative if they have Node.js: `npx serve .`)*

---

## 3. How to Integrate Into Another Project

### Option A — Easiest & Zero Conflicts (`<iframe>`)

Copy `virtual-sitar-piano/` into your main project's public static folder (e.g. `public/virtual-sitar-piano/` in React/Vite/Next.js), then embed it:

```html
<iframe
  src="/virtual-sitar-piano/index.html"
  title="Virtual Sitar Piano"
  style="width: 100%; height: 600px; border: 0; display: block;"
  allow="autoplay"
></iframe>
```

**Why this is usually best:** No CSS collisions, no Three.js version conflicts, no bundler setup needed, and works identically in React, Next.js, Vue, or plain HTML.

---

### Option B — Direct Integration (React / Vite / Next.js / Vanilla JS)

1. **Copy the modules and stylesheet** into your project:
   - `src/` → e.g. `src/piano/`
   - `styles.css` → import it (or scope its rules under a wrapper)
2. **Install Three.js** (matching version):
   ```bash
   npm install three@0.170.0
   ```
   *(If not using a bundler, keep the `<script type="importmap">` block from `index.html`.)*
3. **Include the required DOM elements** (IDs are used by `src/main.js`):
   ```html
   <div id="app" class="app-root">
     <header class="top-controls">
       <div class="control-group">
         <label for="tonic-select" class="control-label">Sa</label>
         <select id="tonic-select" class="minimal-select">
           <option value="0" selected>C</option>
           <option value="1">C#</option>
           <option value="2">D</option>
           <option value="3">D#</option>
           <option value="4">E</option>
           <option value="5">F</option>
           <option value="6">F#</option>
           <option value="7">G</option>
           <option value="8">G#</option>
           <option value="9">A</option>
           <option value="10">A#</option>
           <option value="11">B</option>
         </select>
       </div>
       <div class="octave-readout" id="octave-readout">A#2 – C#5</div>
     </header>
     <div id="swara-popup" class="swara-popup"></div>
     <main id="canvas-container" class="canvas-container"></main>
     <div id="status-notice" class="status-notice" hidden></div>
   </div>
   ```
4. **Load `src/main.js`** as an ES module (or call its initialization after the container mounts in React `useEffect`).

> **Note for React/Next.js:** Wrap initialization inside a client-only component (`'use client'` in Next.js) because Three.js and Web Audio require `window` and WebGL.

---

## 4. Controls & Keyboard Mapping

| Control | Action |
|---|---|
| **White keys (16, left → right)** | `A S D F G H J K L Z X C V B N M` |
| **Black keys (12, left → right)** | `Q W E R T Y U I O P [ ]` |
| **Previous / Next Octave** | `ArrowLeft` / `ArrowRight`, or 3D `<` / `>` cheek buttons |
| **Octave Scrollbar** | Click or drag directly on the 3D 88-key mini-piano below |
| **Mouse / Touch** | Click, multi-touch, or drag-glissando across keys |
| **Tonic (`Sa`)** | Top-left dropdown (`C`–`B`) updates all Carnatic swaras live |

---

## 5. JavaScript Control API (`window.__virtualSitarPiano`)

When mounted, the piano exposes a lightweight global API (or `iframe.contentWindow.__virtualSitarPiano` if same-origin):

```js
// Inspect current state
window.__virtualSitarPiano.getState();
// -> { totalKeys: 28, baseOctave: 3, tonicPitchClass: 0, rangeLabel: 'A#2 – C#5', activeSwaras: [...], activeSlots: [...] }

// Trigger / release a key slot (0..27)
window.__virtualSitarPiano.pressSlot(2, 0.9);   // C3
window.__virtualSitarPiano.releaseSlot(2);

// Shift octaves ('prev' | 'next')
window.__virtualSitarPiano.shiftOctave('next');

// Set Carnatic tonic Sa (0=C .. 11=B)
window.__virtualSitarPiano.setTonic(2);         // D

// Release all held inputs safely
window.__virtualSitarPiano.releaseAll();
```

---

## 6. Quick Customization & Troubleshooting

- **Background color:** Currently white (`#ffffff`). To switch back to black, change `0xffffff` → `0x000000` in `src/scene/pianoScene.js` and `#ffffff` / `#14161a` in `styles.css`.
- **No sound on load?** Browsers block Web Audio until the first click, tap, or keypress — audio unlocks automatically on the first interaction.
- **Offline / no CDN access?** If your friend's environment has no internet access to `cdn.jsdelivr.net`, install `three@0.170.0` via `npm install` or place `three.module.js` locally and update the `importmap` path in `index.html`.
- **Module/CORS error?** Make sure the app is served via `http://localhost` / `https://`, never `file://`.
- **Optional cleanup:** You can delete the `tests/` folder before sending if you only want runtime files.
