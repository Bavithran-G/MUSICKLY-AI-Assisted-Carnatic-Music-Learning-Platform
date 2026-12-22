/* ============================================================
   Learning Mode (Independent of Adventure Progression)
   8 Learning Categories • Bilingual EN / TA • Audio Replay
   ============================================================ */

window.SwaraLokam = window.SwaraLokam || {};

(function (SL) {
  let activeCategory = 'swaras';

  const CATEGORIES = [
    { id: 'swaras',   label: 'Learn Swaras',       icon: '♪' },
    { id: 'ragas',    label: 'Learn Ragas',        icon: '👑' },
    { id: 'arohanam', label: 'Learn Arohanam',     icon: '📈' },
    { id: 'avarohanam', label: 'Learn Avarohanam', icon: '📉' },
    { id: 'rhythm',   label: 'Learn Rhythm',       icon: '🥁' },
    { id: 'listen',   label: 'Listening Practice', icon: '🎧' },
    { id: 'compare',  label: 'Raga Comparison',    icon: '⚖️' },
    { id: 'revision', label: 'Revision Practice',  icon: '🔄' }
  ];

  function renderLearning(container) {
    const s = SL.state.get();
    const lang = s.preferences.language || 'en';

    container.innerHTML = `
      <div class="section-header">
        <div>
          <h1 class="section-title">Learning Mode</h1>
          <p class="section-subtitle">Explore Carnatic concepts freely—no level locks required. Listen, replay, switch between English &amp; தமிழ், and practice right away.</p>
        </div>
        <div style="display:flex; gap:8px;">
          <button class="btn ${lang === 'en' ? 'btn-royal' : 'btn-soft'} btn-sm" id="lang-en-btn" type="button">English</button>
          <button class="btn ${lang === 'ta' ? 'btn-royal' : 'btn-soft'} btn-sm tamil" id="lang-ta-btn" type="button">தமிழ்</button>
        </div>
      </div>

      <div style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:20px;">
        ${CATEGORIES.map((c) => `
          <button class="nav-pill ${activeCategory === c.id ? 'active' : ''}" data-cat="${c.id}" type="button" style="border:1px solid var(--border); background:${activeCategory === c.id ? 'var(--lavender)' : 'var(--ivory-card)'};">
            ${c.icon} ${c.label}
          </button>
        `).join('')}
      </div>

      <div id="learn-body"></div>
    `;

    container.querySelector('#lang-en-btn').addEventListener('click', () => {
      s.preferences.language = 'en'; SL.state.persist(); renderLearning(container);
    });
    container.querySelector('#lang-ta-btn').addEventListener('click', () => {
      s.preferences.language = 'ta'; SL.state.persist(); renderLearning(container);
    });
    container.querySelectorAll('[data-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCategory = btn.dataset.cat;
        renderLearning(container);
      });
    });

    const body = container.querySelector('#learn-body');

    if (activeCategory === 'swaras') {
      body.innerHTML = `
        <div class="card card-elevated" style="margin-bottom:18px;">
          <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px; margin-bottom:14px;">
            <div>
              <h2 style="font-family:var(--font-display); font-size:20px; color:var(--lavender-deep);">The Seven Sapta Swaras</h2>
              <p class="section-subtitle ${lang === 'ta' ? 'tamil' : ''}">
                ${lang === 'ta'
                  ? 'கர்நாடக இசையின் அடிப்படை ஏழு ஸ்வரங்களைத் தட்டி ஒலித்துப் பாருங்கள்.'
                  : 'Tap any swara tile below to hear its exact just-intonation pitch relative to tonic Sa.'}
              </p>
            </div>
            <div style="display:flex; gap:8px;">
              <button class="btn btn-teal btn-sm" id="play-sapta-asc" type="button">🔊 Play Arohanam</button>
              <button class="btn btn-soft btn-sm" id="play-sapta-desc" type="button">🔉 Play Avarohanam</button>
            </div>
          </div>
          <div class="grid-4">
            ${SL.SAPTA_SWARAS.map((sw) => `
              <button class="card" data-play-swara="${sw.code}" type="button" style="text-align:left; border-top:4px solid ${sw.color}; cursor:pointer;">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                  <span style="font-family:var(--font-display); font-size:26px; font-weight:800; color:${sw.color};">${sw.name}</span>
                  <span>🔊</span>
                </div>
                <div style="font-weight:700; font-size:14px;">${sw.full}</div>
                <div style="font-size:12px; color:var(--muted);" class="${lang === 'ta' ? 'tamil' : ''}">
                  ${lang === 'ta' ? sw.tamil : `Associated sound: ${sw.animal}`}
                </div>
              </button>
            `).join('')}
          </div>
          <div style="margin-top:16px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
            <span class="audio-source-badge">🎹 Consistent Tonic Sa: ${SL.audio.getSettings().shruti}</span>
            <button class="btn btn-primary btn-sm" id="practice-swaras-btn" type="button">Try Swara Mini-Game →</button>
          </div>
        </div>
      `;
      body.querySelectorAll('[data-play-swara]').forEach((b) => {
        b.addEventListener('click', () => SL.audio.playSwara(b.dataset.playSwara, 0.7));
      });
      body.querySelector('#play-sapta-asc').addEventListener('click', () => {
        SL.audio.playSequence(['S', 'R2', 'G3', 'M1', 'P', 'D2', 'N3', 'S2']);
      });
      body.querySelector('#play-sapta-desc').addEventListener('click', () => {
        SL.audio.playSequence(['S2', 'N3', 'D2', 'P', 'M1', 'G3', 'R2', 'S']);
      });
      body.querySelector('#practice-swaras-btn').addEventListener('click', () => {
        SL.levelRunner.openQuickPractice('piano', ['shankarabharanam'], '🎹 Sapta Swara Piano Practice', 4);
      });
      return;
    }

    if (activeCategory === 'ragas' || activeCategory === 'arohanam' || activeCategory === 'avarohanam') {
      const modeLabel = activeCategory === 'arohanam' ? 'Arohanam (Ascending)' : (activeCategory === 'avarohanam' ? 'Avarohanam (Descending)' : 'Complete Raga Cards');
      body.innerHTML = `
        <div class="section-subtitle" style="margin-bottom:14px;">Showing all <strong>20 approved ragas</strong> — ${modeLabel}. Mark cards learned (+15 XP) or launch instant practice!</div>
        <div class="grid-2">
          ${SL.APPROVED_RAGAS.map((r) => {
            const isLearned = s.learnedRagas.includes(r.id);
            return `
              <article class="raga-card ${isLearned ? 'learned' : ''}">
                <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
                  <div>
                    <div style="display:flex; gap:6px; flex-wrap:wrap; margin-bottom:4px;">
                      <span class="badge badge-lavender">Rank #${r.rank}</span>
                      <span class="badge ${r.type === 'Melakarta' ? 'badge-gold' : 'badge-teal'}">${r.type}</span>
                      <span class="badge ${r.difficulty === 'Easy' ? 'badge-green' : (r.difficulty === 'Hard' ? 'badge-rose' : 'badge-sky')}">${r.difficulty}</span>
                    </div>
                    <h3 style="font-family:var(--font-display); font-size:19px; color:var(--lavender-deep);">${r.name}</h3>
                    <div style="font-size:12px; color:var(--muted);">${r.parentMelakarta} • ${r.structureType}</div>
                  </div>
                  ${isLearned ? '<span class="badge badge-green">✓ Learned</span>' : ''}
                </div>

                <div class="raga-scale-box">
                  ${activeCategory !== 'avarohanam' ? `<div class="raga-scale-line"><span class="raga-scale-label">Arohanam</span><span class="raga-scale-notes">${SL.formatSwaras(r.arohanam)}</span></div>` : ''}
                  ${activeCategory !== 'arohanam' ? `<div class="raga-scale-line"><span class="raga-scale-label">Avarohanam</span><span class="raga-scale-notes">${SL.formatSwaras(r.avarohanam)}</span></div>` : ''}
                </div>

                <p style="font-size:13.5px; color:var(--navy-soft); margin:0;" class="${lang === 'ta' ? 'tamil' : ''}">
                  ${lang === 'ta' ? r.explanationTa : r.explanationEn}
                </p>

                <div style="display:flex; flex-wrap:wrap; gap:8px; margin-top:auto;">
                  <button class="btn btn-teal btn-sm" data-listen-raga="${r.id}" data-mode="${activeCategory === 'ragas' ? 'both' : activeCategory}" type="button">🔊 Play</button>
                  <button class="btn btn-soft btn-sm" data-prac-raga="${r.id}" type="button">Practice</button>
                  <button class="btn ${isLearned ? 'btn-soft' : 'btn-primary'} btn-sm" data-learn-raga="${r.id}" type="button" ${isLearned ? 'disabled' : ''}>${isLearned ? 'Learned ✓' : 'Mark Learned (+15 XP)'}</button>
                </div>
              </article>
            `;
          }).join('')}
        </div>
      `;
      body.querySelectorAll('[data-listen-raga]').forEach((b) => {
        b.addEventListener('click', () => {
          SL.audio.playRaga(SL.RAGA_BY_ID[b.dataset.listenRaga], b.dataset.mode);
        });
      });
      body.querySelectorAll('[data-prac-raga]').forEach((b) => {
        b.addEventListener('click', () => {
          const r = SL.RAGA_BY_ID[b.dataset.pracRaga];
          const type = activeCategory === 'arohanam' ? 'arohanam' : (activeCategory === 'avarohanam' ? 'avarohanam' : 'missing-swara');
          SL.levelRunner.openQuickPractice(type, [r.id], `Practice: ${r.name}`, 3);
        });
      });
      body.querySelectorAll('[data-learn-raga]').forEach((b) => {
        b.addEventListener('click', () => {
          SL.gamification.markRagaLearned(b.dataset.learnRaga);
          SL.ui.refreshHud();
          SL.ui.toast(`Marked ${SL.RAGA_BY_ID[b.dataset.learnRaga].name} as learned! (+15 XP, +5 💎)`, 'success');
          renderLearning(container);
        });
      });
      return;
    }

    if (activeCategory === 'rhythm') {
      body.innerHTML = `
        <div class="card card-elevated">
          <h2 style="font-family:var(--font-display); font-size:21px; color:var(--lavender-deep); margin-bottom:8px;">Learn Carnatic Rhythm &amp; Tala</h2>
          <p style="font-size:14px; color:var(--muted); margin:0 0 16px;" class="${lang === 'ta' ? 'tamil' : ''}">
            ${lang === 'ta'
              ? 'ஆதி தாளம், ரூபக தாளம் போன்ற தாள அமைப்புகளைக் கேட்டுத் தட்டிப் பழகுங்கள்.'
              : 'Tap any mridangam syllable to hear its timbre, or listen to a full tala pattern before trying Rhythm Challenge.'}
          </p>
          <div style="display:flex; flex-wrap:wrap; gap:10px; margin-bottom:18px;">
            ${['TA', 'DHI', 'TOM', 'NAM'].map((syl) => `
              <button class="drum-pad-btn" data-learn-beat="${syl}" type="button" style="padding:14px 22px; font-size:15px;">🥁 ${syl}</button>
            `).join('')}
          </div>
          <div class="grid-2">
            ${SL.questions.RHYTHM_PATTERNS.map((p, i) => `
              <div class="card" style="background:var(--ivory-soft);">
                <div style="font-weight:800; font-size:14.5px;">${p.name}</div>
                <div style="font-size:13px; color:var(--teal-deep); font-weight:700; margin:6px 0;">${p.pattern.join('  •  ')}</div>
                <button class="btn btn-teal btn-sm" data-play-pat="${i}" type="button">🔊 Play Pattern</button>
              </div>
            `).join('')}
          </div>
          <div style="margin-top:16px;">
            <button class="btn btn-primary" id="start-rhythm-game" type="button">Start Rhythm Challenge →</button>
          </div>
        </div>
      `;
      body.querySelectorAll('[data-learn-beat]').forEach((b) => {
        b.addEventListener('click', () => SL.audio.playBeat(b.dataset.learnBeat));
      });
      body.querySelectorAll('[data-play-pat]').forEach((b) => {
        b.addEventListener('click', () => SL.audio.playRhythmPattern(SL.questions.RHYTHM_PATTERNS[Number(b.dataset.playPat)].pattern));
      });
      body.querySelector('#start-rhythm-game').addEventListener('click', () => {
        SL.levelRunner.openQuickPractice('rhythm', null, '🥁 Rhythm Practice', 4);
      });
      return;
    }

    if (activeCategory === 'listen') {
      body.innerHTML = `
        <div class="card card-elevated" style="text-align:center; padding:32px;">
          <div style="font-size:48px; margin-bottom:8px;">🎧</div>
          <h2 style="font-family:var(--font-display); font-size:24px; color:var(--lavender-deep);">Focused Listening Practice</h2>
          <p style="font-size:14px; color:var(--muted); max-width:540px; margin:8px auto 18px;">
            Train your ear using Echo phrases, Swara Memory, and Raga scale recognition. You have unlimited audio replays and optional slow playback!
          </p>
          <div style="display:flex; justify-content:center; flex-wrap:wrap; gap:10px;">
            <button class="btn btn-primary" id="lp-echo" type="button">📢 Echo Challenge</button>
            <button class="btn btn-royal" id="lp-mem" type="button">🧠 Swara Memory</button>
            <button class="btn btn-teal" id="lp-id" type="button">🎵 Identify Raga</button>
          </div>
        </div>
      `;
      body.querySelector('#lp-echo').addEventListener('click', () => SL.levelRunner.openQuickPractice('echo', null, '📢 Listening: Echo Challenge', 5));
      body.querySelector('#lp-mem').addEventListener('click', () => SL.levelRunner.openQuickPractice('swara-memory', null, '🧠 Listening: Swara Memory', 5));
      body.querySelector('#lp-id').addEventListener('click', () => SL.levelRunner.openQuickPractice('identify-raga', null, '🎧 Listening: Identify Raga', 5));
      return;
    }

    if (activeCategory === 'compare') {
      SL.router.go('library', { tab: 'compare' });
      return;
    }

    // Revision practice (spaced repetition)
    const recs = SL.gamification.getRecommendedRevisions(6);
    body.innerHTML = `
      <div class="card card-elevated">
        <h2 style="font-family:var(--font-display); font-size:21px; color:var(--lavender-deep); margin-bottom:6px;">Smart Revision Queue</h2>
        <p style="font-size:13.5px; color:var(--muted); margin:0 0 16px;">Prioritized by your accuracy and time since last practice.</p>
        <div class="grid-2">
          ${recs.map((item) => `
            <div class="card" style="background:var(--ivory-soft); display:flex; justify-content:space-between; align-items:center; gap:12px;">
              <div>
                <div style="font-weight:800; font-size:15px;">${item.raga.name}</div>
                <div style="font-size:12px; color:var(--muted);">${item.reason}${item.acc !== null ? ` • ${item.acc}% accuracy` : ''}</div>
              </div>
              <button class="btn btn-royal btn-sm" data-rev-raga="${item.raga.id}" type="button">Revise →</button>
            </div>
          `).join('')}
        </div>
      </div>
    `;
    body.querySelectorAll('[data-rev-raga]').forEach((b) => {
      b.addEventListener('click', () => {
        const r = SL.RAGA_BY_ID[b.dataset.revRaga];
        SL.levelRunner.openQuickPractice('raga-detective', [r.id], `Revision: ${r.name}`, 3);
      });
    });
  }

  SL.views = SL.views || {};
  SL.views.learn = renderLearning;
})(window.SwaraLokam);
