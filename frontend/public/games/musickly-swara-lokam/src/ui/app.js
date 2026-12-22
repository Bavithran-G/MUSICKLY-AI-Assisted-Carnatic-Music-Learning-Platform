/* ============================================================
   Main Router, HUD Sync, Settings Modal, Toasts & Boot
   Integrates SWARA LOKAM inside the MUSICKLY shell
   ============================================================ */

window.SwaraLokam = window.SwaraLokam || {};

(function (SL) {
  let currentRoute = 'home';

  function toast(message, kind = 'info') {
    const root = document.getElementById('toast-root');
    if (!root) return;
    const el = document.createElement('div');
    el.className = `toast ${kind}`;
    el.textContent = message;
    root.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.25s ease';
      setTimeout(() => el.remove(), 260);
    }, 3200);
  }

  function openModal(html, wide = false) {
    const root = document.getElementById('modal-root');
    root.innerHTML = `
      <div class="modal-dialog ${wide ? 'wide' : ''}" role="dialog" aria-modal="true">
        <button class="modal-close" type="button" aria-label="Close modal">×</button>
        ${html}
      </div>
    `;
    root.classList.add('open');
    root.setAttribute('aria-hidden', 'false');
    root.querySelector('.modal-close').addEventListener('click', closeModal);
  }

  function closeModal() {
    const root = document.getElementById('modal-root');
    root.classList.remove('open');
    root.setAttribute('aria-hidden', 'true');
    root.innerHTML = '';
  }

  function refreshHud() {
    const s = SL.state.get();
    const avatarItem = SL.SHOP_ITEMS.find((i) => i.id === s.equippedAvatar) || SL.SHOP_ITEMS[0];
    document.getElementById('hud-xp').textContent = s.xp;
    document.getElementById('hud-gems').textContent = s.gems;
    document.getElementById('hud-streak').textContent = s.streak;
    document.getElementById('hud-level').textContent = `Lv ${SL.state.getPlayerLevel()}`;
    document.getElementById('hud-avatar-emoji').textContent = avatarItem.emoji;
    const shrutiLbl = document.getElementById('hud-shruti-label');
    if (shrutiLbl) shrutiLbl.textContent = `Sa: ${s.preferences.shruti}`;
    const droneBtn = document.getElementById('shruti-toggle-btn');
    if (droneBtn) droneBtn.setAttribute('aria-pressed', String(SL.audio.isDroneActive()));
  }

  function openSettingsModal() {
    const s = SL.state.get();
    const p = s.preferences;
    openModal(`
      <h2 style="font-family:var(--font-display); font-size:24px; color:var(--lavender-deep); margin-bottom:16px;">⚙️ Audio &amp; Accessibility Settings</h2>
      <div style="display:flex; flex-direction:column; gap:14px;">
        <label style="display:flex; justify-content:space-between; align-items:center; gap:12px;">
          <span><strong>Tonic Shruti (Sa Pitch)</strong><br/><small style="color:var(--muted);">Consistent pitch reference for all swara exercises.</small></span>
          <select class="select" id="set-shruti" style="width:120px;">
            ${Object.keys(SL.audio.SHURTI_FREQS).map((k) => `<option value="${k}" ${p.shruti === k ? 'selected' : ''}>${k}</option>`).join('')}
          </select>
        </label>

        <label style="display:flex; justify-content:space-between; align-items:center; gap:12px;">
          <span><strong>Master Volume</strong><br/><small style="color:var(--muted);">${Math.round(p.volume * 100)}%</small></span>
          <input id="set-vol" type="range" min="0" max="1" step="0.05" value="${p.volume}" style="width:160px;" />
        </label>

        <label style="display:flex; justify-content:space-between; align-items:center;">
          <span><strong>Mute All Audio</strong></span>
          <input id="set-mute" type="checkbox" ${p.muted ? 'checked' : ''} style="width:20px;height:20px;" />
        </label>

        <label style="display:flex; justify-content:space-between; align-items:center;">
          <span><strong>Sound Effects (SFX)</strong></span>
          <input id="set-sfx" type="checkbox" ${p.sfx ? 'checked' : ''} style="width:20px;height:20px;" />
        </label>

        <label style="display:flex; justify-content:space-between; align-items:center;">
          <span><strong>Slow Playback Mode (0.68×)</strong></span>
          <input id="set-slow" type="checkbox" ${p.slowMode ? 'checked' : ''} style="width:20px;height:20px;" />
        </label>

        <label style="display:flex; justify-content:space-between; align-items:center;">
          <span><strong>Subtle Expressive Gamaka Vibrato</strong></span>
          <input id="set-gamaka" type="checkbox" ${p.gamakaHint ? 'checked' : ''} style="width:20px;height:20px;" />
        </label>

        <label style="display:flex; justify-content:space-between; align-items:center;">
          <span><strong>Reduced Motion (Accessibility)</strong></span>
          <input id="set-motion" type="checkbox" ${p.reducedMotion ? 'checked' : ''} style="width:20px;height:20px;" />
        </label>

        <div style="border-top:1px solid var(--border); padding-top:14px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
          <button class="btn btn-danger btn-sm" id="set-reset-btn" type="button">Reset All Progress</button>
          <button class="btn btn-primary btn-sm" id="set-done-btn" type="button">Save &amp; Close</button>
        </div>
      </div>
    `);

    const sync = () => {
      p.shruti = document.getElementById('set-shruti').value;
      p.volume = Number(document.getElementById('set-vol').value);
      p.muted = document.getElementById('set-mute').checked;
      p.sfx = document.getElementById('set-sfx').checked;
      p.slowMode = document.getElementById('set-slow').checked;
      p.gamakaHint = document.getElementById('set-gamaka').checked;
      p.reducedMotion = document.getElementById('set-motion').checked;
      SL.state.hydrateAudioAndTheme();
      SL.state.persist();
      refreshHud();
    };

    ['set-shruti', 'set-vol', 'set-mute', 'set-sfx', 'set-slow', 'set-gamaka', 'set-motion'].forEach((id) => {
      document.getElementById(id).addEventListener('change', sync);
    });
    document.getElementById('set-done-btn').addEventListener('click', () => {
      sync();
      closeModal();
      toast('Settings saved.', 'success');
    });
    document.getElementById('set-reset-btn').addEventListener('click', () => {
      if (confirm('Are you sure you want to reset ALL SWARA LOKAM progress, XP, keys, and stars? This cannot be undone.')) {
        SL.audio.stopDrone();
        SL.audio.stopSequence();
        SL.state.resetAll();
        refreshHud();
        closeModal();
        go('home');
        toast('Progress has been reset.', 'warn');
      }
    });
  }

  function go(route, params) {
    if (!SL.views[route]) route = 'home';
    currentRoute = route;
    SL.audio.stopSequence();

    document.querySelectorAll('.nav-pill, .m-nav-btn').forEach((el) => {
      el.classList.toggle('active', el.dataset.route === route);
    });

    const view = document.getElementById('app-view');
    SL.views[route](view, params);
    view.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
    refreshHud();
  }

  // Global delegated routing for any button with data-route
  function bindGlobalEvents() {
    document.addEventListener('click', (e) => {
      const target = e.target.closest('[data-route]');
      if (target) {
        e.preventDefault();
        go(target.dataset.route);
      }
    });

    document.getElementById('brand-home-btn').addEventListener('click', () => go('home'));
    document.getElementById('settings-btn').addEventListener('click', openSettingsModal);
    document.getElementById('shruti-toggle-btn').addEventListener('click', () => {
      const on = SL.audio.toggleDrone();
      refreshHud();
      toast(on ? `Tanpura shruti drone ON (Sa: ${SL.audio.getSettings().shruti})` : 'Tanpura shruti drone OFF', 'info');
    });

    // Backdrop click & Escape to close modal
    const modalRoot = document.getElementById('modal-root');
    modalRoot.addEventListener('click', (e) => {
      if (e.target === modalRoot) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modalRoot.classList.contains('open')) {
        closeModal();
      }
    });
  }

  SL.ui = { toast, openModal, closeModal, refreshHud };
  SL.router = { go, getCurrent: () => currentRoute };

  function boot() {
    SL.state.hydrateAudioAndTheme();
    bindGlobalEvents();
    SL.state.subscribe(refreshHud);
    go('home');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window.SwaraLokam);
