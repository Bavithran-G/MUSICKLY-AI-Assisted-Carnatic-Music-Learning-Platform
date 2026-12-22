/* ============================================================
   Interactive 7-World Adventure Map & Level Drawer
   ============================================================ */

window.SwaraLokam = window.SwaraLokam || {};

(function (SL) {
  let selectedWorldId = null;

  function openWorldStory(world, onDone) {
    const html = `
      <div style="text-align:center;">
        <div style="font-size:52px; margin-bottom:8px;">${world.guideEmoji}</div>
        <span class="badge badge-gold">World ${world.id} • ${world.name}</span>
        <h2 style="font-family:var(--font-display); font-size:24px; color:var(--lavender-deep); margin:10px 0 6px;">${world.guideName}</h2>
        <p style="font-size:15px; color:var(--navy); max-width:500px; margin:0 auto 18px; line-height:1.6;">
          “${world.introDialogue}”
        </p>
        <div style="display:flex; justify-content:center; gap:8px; flex-wrap:wrap; margin-bottom:18px;">
          <span class="badge badge-teal">Reward: ${world.keyIcon} ${world.keyName}</span>
          <span class="badge badge-lavender">${world.levels.length} Interactive Levels</span>
        </div>
        <button id="story-enter-btn" class="btn btn-primary btn-lg" type="button">Begin Exploring ${world.name} →</button>
      </div>
    `;
    SL.ui.openModal(html);
    document.getElementById('story-enter-btn').addEventListener('click', () => {
      SL.state.get().storySeenWorlds[world.id] = true;
      SL.state.persist();
      SL.ui.closeModal();
      if (onDone) onDone();
    });
  }

  function renderMap(container) {
    const s = SL.state.get();
    if (!selectedWorldId || !SL.WORLD_BY_ID[selectedWorldId]) {
      selectedWorldId = s.currentWorldId || 1;
    }
    const activeWorld = SL.WORLD_BY_ID[selectedWorldId];
    const activeUnlocked = SL.state.isWorldUnlocked(activeWorld.id);

    container.innerHTML = `
      <div class="section-header">
        <div>
          <h1 class="section-title">Swara Lokam World Map</h1>
          <p class="section-subtitle">Seven interconnected musical worlds • 35 playable levels • Unlock each world sequentially by defeating its Guardian (4/5).</p>
        </div>
        <div class="badge badge-gold" style="font-size:13px; padding:8px 14px;">
          🗝️ Keys: ${s.collectedKeys.length} / 7
        </div>
      </div>

      <section class="world-map-board">
        ${SL.illustrations.worldMapSvg(s)}
      </section>

      <!-- Active World Level Selector -->
      <section class="card card-elevated" style="margin-bottom:24px;" id="active-world-panel">
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:14px; margin-bottom:16px;">
          <div style="display:flex; align-items:center; gap:14px;">
            <div style="width:54px; height:54px; border-radius:18px; display:grid; place-items:center; font-size:28px; color:#fff; background:${activeWorld.themeColor};">${activeWorld.icon}</div>
            <div>
              <span class="badge badge-lavender">World ${activeWorld.id} • ${activeWorld.subtitle}</span>
              <h2 style="font-family:var(--font-display); font-size:24px; color:var(--lavender-deep); margin-top:4px;">${activeWorld.name}</h2>
            </div>
          </div>
          <div style="display:flex; gap:8px; align-items:center;">
            <span class="badge badge-teal">${activeWorld.keyIcon} ${activeWorld.keyName}</span>
            <button class="btn btn-soft btn-sm" id="world-story-btn" type="button">${activeWorld.guideEmoji} Talk to ${activeWorld.guideName.split(' ')[0]}</button>
          </div>
        </div>

        ${!activeUnlocked ? `
          <div style="padding:18px; border-radius:var(--r-md); background:var(--gold-soft); border:1px solid rgba(212,155,53,0.4); color:var(--gold-deep); font-weight:700;">
            🔒 Complete World ${activeWorld.id - 1}'s Guardian Challenge (score 4/5) to unlock ${activeWorld.name}.
          </div>
        ` : `
          <div class="level-list">
            ${activeWorld.levels.map((lvl, idx) => {
              const lvlUnlocked = SL.state.isLevelUnlocked(lvl.id);
              const comp = s.completedLevels[lvl.id];
              const stars = comp ? comp.stars : 0;
              const isGuard = lvl.type === 'guardian' || lvl.type === 'final-boss';
              return `
                <div class="level-row ${isGuard ? 'guardian' : ''} ${comp ? 'completed' : ''} ${lvlUnlocked ? '' : 'locked'}">
                  <div style="display:flex; align-items:center; gap:14px; min-width:0;">
                    <div class="level-num">${lvlUnlocked ? (comp ? '✓' : lvl.id) : '🔒'}</div>
                    <div>
                      <div style="font-weight:800; font-size:15px; display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                        <span>${lvl.name}</span>
                        ${isGuard ? `<span class="badge badge-gold">${lvl.type === 'final-boss' ? '7-Shield Finale' : 'Guardian Challenge'}</span>` : ''}
                      </div>
                      <div style="font-size:12.5px; color:var(--muted); margin-top:2px;">${lvl.desc}</div>
                      ${comp ? `<div style="font-size:13px; color:var(--gold-deep); margin-top:3px; font-weight:700;">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)} • Best ${comp.bestCorrect}/${comp.total}</div>` : ''}
                    </div>
                  </div>
                  <button class="btn ${comp ? 'btn-soft' : (isGuard ? 'btn-primary' : 'btn-royal')} btn-sm"
                          data-play-level="${lvl.id}" ${lvlUnlocked ? '' : 'disabled'} type="button">
                    ${comp ? 'Replay' : (lvlUnlocked ? (isGuard ? 'Challenge' : 'Play') : 'Locked')}
                  </button>
                </div>
              `;
            }).join('')}
          </div>
        `}
      </section>

      <!-- All 7 Worlds Overview Grid -->
      <h2 style="font-family:var(--font-display); font-size:20px; color:var(--lavender-deep); margin-bottom:12px;">All Seven Worlds</h2>
      <div class="world-cards-grid">
        ${SL.WORLDS.map((w) => {
          const unlocked = SL.state.isWorldUnlocked(w.id);
          const completed = !!s.completedWorlds[w.id];
          const pct = SL.state.getWorldCompletionPct(w.id);
          return `
            <div class="world-card ${w.id === activeWorld.id ? 'active-world' : ''} ${completed ? 'completed-world' : ''} ${unlocked ? '' : 'locked'}" data-select-world="${w.id}" style="cursor:pointer;">
              <div class="world-card-banner" style="background:${w.themeColor};">
                <span style="font-size:30px;">${unlocked ? w.icon : '🔒'}</span>
                <div>
                  <div style="font-size:11px; font-weight:700; opacity:0.88;">WORLD ${w.id}</div>
                  <div style="font-family:var(--font-display); font-size:16px; font-weight:800;">${w.name}</div>
                </div>
              </div>
              <div style="font-size:13px; color:var(--navy-soft);">${w.subtitle}</div>
              <div class="progress-track"><div class="progress-fill" style="width:${pct}%;"></div></div>
              <div style="display:flex; justify-content:space-between; font-size:12px; font-weight:700; color:var(--muted);">
                <span>${pct}% Complete</span>
                <span>${s.collectedKeys.includes(w.keyId) ? `✓ ${w.keyName}` : `${w.keyIcon} ${w.keyName}`}</span>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;

    // SVG node clicks
    container.querySelectorAll('.map-node').forEach((node) => {
      node.addEventListener('click', () => {
        selectedWorldId = Number(node.dataset.worldId);
        renderMap(container);
        const panel = container.querySelector('#active-world-panel');
        if (panel) panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    });

    container.querySelectorAll('[data-select-world]').forEach((card) => {
      card.addEventListener('click', () => {
        selectedWorldId = Number(card.dataset.selectWorld);
        renderMap(container);
      });
    });

    const storyBtn = container.querySelector('#world-story-btn');
    if (storyBtn) {
      storyBtn.addEventListener('click', () => openWorldStory(activeWorld));
    }

    container.querySelectorAll('[data-play-level]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const lvlId = Number(btn.dataset.playLevel);
        if (!s.storySeenWorlds[activeWorld.id] && lvlId === activeWorld.levels[0].id) {
          openWorldStory(activeWorld, () => SL.levelRunner.openLevel(lvlId));
        } else {
          SL.levelRunner.openLevel(lvlId);
        }
      });
    });
  }

  SL.views = SL.views || {};
  SL.views.map = renderMap;
  SL.mapUi = { openWorldStory };
})(window.SwaraLokam);
