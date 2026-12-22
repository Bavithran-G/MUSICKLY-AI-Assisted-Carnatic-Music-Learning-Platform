# Shruti Box / Tambura — Integration & Reuse Guide

Standalone, zero-build-step Shruti Box / Tambura drone component using **real CC0-licensed acoustic Tambura recordings** and dual-voice equal-power crossfade looping.

It is completely separate from the existing Virtual Sitar Piano (`virtual-sitar-piano`) and does not modify any sitar files.

---

## Run Standalone

Serve over HTTP (required for ES modules and audio `fetch`):

```bash
cd shruti-box
python -m http.server 8091
```

Then open **http://127.0.0.1:8091/** in your browser.

---

## Run Component Tests & Audio Sample Analyzer

With the server running, open:

**http://127.0.0.1:8091/tests/test_runner.html**

This validates:
- All 12 chromatic note definitions (`C`..`B`)
- Pitch-ratio math and closest-octave selection
- Single-selection tonic enforcement
- Volume clamping and state synchronization
- Live decoding, pitch detection, and active loop-region inspection of the real CC0 Tambura MP3 files

---

## Integrate Into Virtual Sitar Piano (or Any Web App)

### Option A — Embed via `<iframe>` (Zero CSS/JS conflicts)

```html
<iframe
  src="../shruti-box/index.html"
  title="Shruti Box / Tambura"
  style="width: 100%; max-width: 820px; height: 610px; border: 0; display: block; margin: 0 auto;"
  allow="autoplay"
></iframe>
```

### Option B — Direct ES Module Import (with optional Sa sync)

```html
<link rel="stylesheet" href="./shruti-box/src/ui/shrutiBox.css" />
<div id="shruti-container"></div>
<script type="module">
  import { ShrutiBox } from './shruti-box/src/ui/shrutiBoxComponent.js';

  const shruti = new ShrutiBox(document.getElementById('shruti-container'), {
    initialNote: 'C',
    initialVolume: 0.75,
    onTonicChange: (pitchClass, noteName) => {
      // Optionally sync tonic Sa with the existing Virtual Sitar Piano:
      window.__virtualSitarPiano?.setTonic(pitchClass);
    },
  });
</script>
```

All component styles are prefixed with `.sbx-` so they will not collide with host stylesheets.
