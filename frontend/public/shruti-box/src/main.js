/**
 * Standalone bootstrap for the Shruti Box / Tambura component.
 */

import { ShrutiBox } from './ui/shrutiBoxComponent.js';

function init() {
  const mount = document.getElementById('shruti-box-mount');
  if (!mount) return;

  const shrutiBox = new ShrutiBox(mount, {
    initialNote: 'C',
    initialVolume: 0.75,
    showSampleSelector: true,
    onTonicChange: (pitchClass, noteName) => {
      document.dispatchEvent(
        new CustomEvent('shruti-box:tonic-change', {
          detail: { pitchClass, noteName },
        }),
      );
    },
  });

  // Expose lightweight runtime API for diagnostics, testing & host integration
  window.__shrutiBox = {
    instance: shrutiBox,
    getState: () => shrutiBox.getState(),
    selectNote: (note, options) => shrutiBox.selectNote(note, options),
    play: (note) => shrutiBox.play(note),
    stop: () => shrutiBox.stop(),
    setVolume: (v) => shrutiBox.setVolume(v),
  };
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
