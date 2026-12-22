/* ============================================================
   SWARA LOKAM Home Screen
   Main kingdom showcase, Continue Adventure priority CTA,
   navigation tiles, 7 Magical Keys tracker & Adaptive Review
   ============================================================ */

window.SwaraLokam = window.SwaraLokam || {};

(function (SL) {
  function renderHome(container) {
    const s = SL.state.get();
    const next = SL.state.getNextPlayableLevel();
    const completedTotal = Object.keys(s.completedLevels).length;
    const totalPct = Math.round((completedTotal / SL.ALL_LEVELS.length) * 100);
    const totalStars = Object.values(s.completedLevels).reduce((sum, l) => sum + (l.stars || 0), 0);
    const recs = SL.gamification.getRecommendedRevisions(3);

    container.innerHTML = `
      <section class="kingdom-hero">
        <div class="kingdom-hero-content">
          <div class="hero-eyebrow">✨ MUSICKLY Game Universe • 7 Worlds • 20 Approved Ragas</div>
          <h1 class="hero-title">SWARA LOKAM</h1>
          <p class="hero-tagline">Enter a magical world of Carnatic music.</p>
          <p style="font-size:14px; color:rgba(255,250,240,0.84); margin:0 0 18px; max-width:520px;">
            The Silent Shadow has stolen the seven musical keys. Explore enchanted worlds, listen closely, solve swara &amp; rhythm puzzles, and restore harmony!
          </p>

          <div class="hero-progress-strip">
            <div class="hero-progress-meta">
              <span>Next: World ${next.world.id} • ${next.level.name}</span>
              <span>${completedTotal}/35 Levels (${totalPct}%)</span>
            </div>
            <div class="progress-track" style="background:rgba(255,255,255,0.18);">
              <div class="progress-fill" style="width:${totalPct}%;"></div>
            </div>
          </div>

          <div class="hero-actions">
            <button id="hero-continue-btn" class="btn btn-primary btn-lg" type="button">
              ▶ Continue Adventure
            </button>
            <button class="btn btn-soft btn-lg" type="button" data-route="map" style="background:rgba(255,253,248,0.15); color:#fffaf0; border-color:rgba(255,253,248,0.35);">
              🗺️ Explore Worlds
            </button>
          </div>
        </div>
        <div class="hero-art">${SL.illustrations.kingdomHeroSvg()}</div>
      </section>

      <!-- Main Navigation Tiles -->
      <section class="home-nav-grid" aria-label="Swara Lokam Quick Actions">
        <button class="home-nav-tile featured" id="tile-continue" type="button">
          <span class="tile-icon">▶</span>
          <span class="tile-title">Continue Adventure</span>
          <span class="tile-desc">Level ${next.level.id}: ${next.level.name}</span>
        </button>
        <button class="home-nav-tile" data-route="map" type="button">
          <span class="tile-icon">🗺️</span>
          <span class="tile-title">Explore Worlds</span>
          <span class="tile-desc">${s.unlockedWorlds.length}/7 worlds unlocked</span>
        </button>
        <button class="home-nav-tile" data-route="minigames" type="button">
          <span class="tile-icon">🎮</span>
          <span class="tile-title">Mini Games</span>
          <span class="tile-desc">15 interactive games</span>
        </button>
        <button class="home-nav-tile" data-route="daily" type="button">
          <span class="tile-icon">🔥</span>
          <span class="tile-title">Daily Challenge</span>
          <span class="tile-desc">${s.streak}-day streak • +50 XP</span>
        </button>
        <button class="home-nav-tile" data-route="rewards" type="button">
          <span class="tile-icon">🏆</span>
          <span class="tile-title">My Rewards</span>
          <span class="tile-desc">${s.collectedKeys.length}/7 keys • ${totalStars} ★</span>
        </button>
      </section>

      <!-- Seven Magical Keys Strip -->
      <section class="card card-elevated" style="margin-bottom:20px;">
        <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px; margin-bottom:14px;">
          <div>
            <h2 style="font-family:var(--font-display); font-size:20px; color:var(--lavender-deep);">The Seven Magical Keys</h2>
            <p style="font-size:13px; color:var(--muted); margin:2px 0 0;">Defeat each World Guardian (score 4/5) to unlock its key and open the next world.</p>
          </div>
          <span class="badge badge-gold">${s.collectedKeys.length} / 7 Collected</span>
        </div>
        <div class="keys-strip">
          ${SL.WORLDS.map((w) => {
            const has = s.collectedKeys.includes(w.keyId);
            return `
              <div class="key-slot ${has ? 'collected' : ''}">
                <div class="key-slot-icon">${w.keyIcon}</div>
                <div class="key-slot-name">${w.keyName}</div>
              </div>
            `;
          }).join('')}
        </div>
      </section>

      <!-- Interactive Play Strip: Learning Mode + Adaptive Recommendations -->
      <div class="grid-2">
        <section class="card">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
            <h3 style="font-size:17px; color:var(--lavender-deep);">Recommended Revision</h3>
            <span class="badge badge-teal">Spaced Repetition</span>
          </div>
          <div style="display:flex; flex-direction:column; gap:10px;">
            ${recs.map((item) => `
              <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; padding:10px 12px; border-radius:var(--r-md); background:var(--ivory-soft); border:1px solid var(--border);">
                <div>
                  <div style="font-weight:800; font-size:14px;">${item.raga.name} <span class="badge badge-lavender" style="margin-left:4px;">${item.raga.type}</span></div>
                  <div style="font-size:12px; color:var(--muted);">${item.reason}${item.acc !== null ? ` • Accuracy: ${item.acc}%` : ''}</div>
                </div>
                <button class="btn btn-teal btn-sm" data-practice-raga="${item.raga.id}" type="button">Practice</button>
              </div>
            `).join('')}
          </div>
        </section>

        <section class="card" style="display:flex; flex-direction:column; justify-content:space-between; background:linear-gradient(155deg,#fffdf8,#ebe5f7);">
          <div>
            <span class="badge badge-gold" style="margin-bottom:8px;">Core Philosophy</span>
            <h3 style="font-family:var(--font-display); font-size:20px; color:var(--lavender-deep); margin-bottom:8px;">Learn Before You Test</h3>
            <p style="font-size:13.5px; color:var(--navy-soft); margin:0 0 12px;">
              <strong>Explore → Discover → Listen → Play → Solve → Earn → Unlock → Master.</strong><br/>
              Visit Learning Mode anytime to hear Sapta Swaras, toggle English &amp; Tamil explanations, and explore all 20 approved ragas freely.
            </p>
            <div class="audio-source-badge">🎧 Live Web Audio Synth • Swara &amp; Tanpura Shruti</div>
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:10px; margin-top:16px;">
            <button class="btn btn-royal btn-sm" data-route="learn" type="button">📖 Open Learning Mode</button>
            <button class="btn btn-soft btn-sm" data-route="library" type="button">🎵 Explore 20 Ragas</button>
          </div>
        </section>
      </div>
    `;

    const goContinue = () => SL.levelRunner.openLevel(next.level.id);
    container.querySelector('#hero-continue-btn').addEventListener('click', goContinue);
    container.querySelector('#tile-continue').addEventListener('click', goContinue);
    container.querySelectorAll('[data-practice-raga]').forEach((btn) => {
      btn.addEventListener('click', () => {
        SL.levelRunner.openQuickPractice('identify-raga', [btn.dataset.practiceRaga], `Practice: ${SL.RAGA_BY_ID[btn.dataset.practiceRaga].name}`);
      });
    });
  }

  SL.views = SL.views || {};
  SL.views.home = renderHome;
})(window.SwaraLokam);
