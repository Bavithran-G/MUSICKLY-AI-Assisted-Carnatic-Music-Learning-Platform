/* ============================================================
   Daily Challenges, My Rewards (Keys, Achievements, Gem Shop)
   & Player Dashboard (Accuracy, Raga Mastery, Recommendations)
   ============================================================ */

window.SwaraLokam = window.SwaraLokam || {};

(function (SL) {
  function renderDaily(container) {
    const s = SL.state.get();
    const today = SL.state.todayStr();
    const doneList = s.dailyCompleted[today] || [];
    const recs = SL.gamification.getRecommendedRevisions(1);

    container.innerHTML = `
      <div class="section-header">
        <div>
          <h1 class="section-title">Daily Challenges</h1>
          <p class="section-subtitle">Fresh daily missions reset each calendar day (${today}) to keep your ear sharp and grow your streak.</p>
        </div>
        <span class="badge badge-gold" style="font-size:14px; padding:8px 14px;">🔥 ${s.streak}-Day Streak</span>
      </div>

      <div class="grid-2" style="margin-bottom:20px;">
        ${SL.DAILY_MISSIONS.map((m) => {
          const done = doneList.includes(m.id);
          return `
            <div class="card card-elevated" style="display:flex; justify-content:space-between; align-items:center; gap:14px; ${done ? 'border-color:var(--green); background:var(--green-soft);' : ''}">
              <div style="display:flex; align-items:center; gap:14px;">
                <span style="font-size:32px;">${done ? '✅' : m.icon}</span>
                <div>
                  <div style="font-weight:800; font-size:15.5px;">${m.title}</div>
                  <div style="font-size:12.5px; color:var(--muted);">Reward: +${m.xp} XP &amp; +${m.gems} 💎</div>
                </div>
              </div>
              <button class="btn ${done ? 'btn-soft' : 'btn-primary'} btn-sm" data-daily-id="${m.id}" type="button">
                ${done ? 'Replay' : 'Start →'}
              </button>
            </div>
          `;
        }).join('')}
      </div>

      ${recs.length ? `
        <div class="card" style="background:linear-gradient(145deg,#fffdf8,#ebe5f7); display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px;">
          <div>
            <span class="badge badge-teal">Personalized Revision</span>
            <h3 style="margin-top:6px; color:var(--lavender-deep);">Focus Raga of the Day: ${recs[0].raga.name}</h3>
            <p style="font-size:13px; color:var(--navy-soft); margin:2px 0 0;">${recs[0].reason} • ${SL.formatSwaras(recs[0].raga.arohanam)}</p>
          </div>
          <button class="btn btn-royal btn-sm" id="daily-focus-btn" type="button">Practice ${recs[0].raga.name} →</button>
        </div>
      ` : ''}
    `;

    container.querySelectorAll('[data-daily-id]').forEach((b) => {
      b.addEventListener('click', () => {
        const m = SL.DAILY_MISSIONS.find((x) => x.id === b.dataset.dailyId);
        SL.levelRunner.openQuickPractice(m.type, null, `${m.icon} ${m.title}`, m.count, m.id);
      });
    });
    const focusBtn = container.querySelector('#daily-focus-btn');
    if (focusBtn && recs[0]) {
      focusBtn.addEventListener('click', () => {
        SL.levelRunner.openQuickPractice('identify-raga', [recs[0].raga.id], `Daily Focus: ${recs[0].raga.name}`, 3);
      });
    }
  }

  function renderRewards(container) {
    const s = SL.state.get();
    const totalStars = Object.values(s.completedLevels).reduce((sum, l) => sum + (l.stars || 0), 0);

    container.innerHTML = `
      <div class="section-header">
        <div>
          <h1 class="section-title">My Rewards &amp; Treasure</h1>
          <p class="section-subtitle">Collected Magical Keys, earned achievements, and unlockable avatars &amp; palace themes using Musical Gems.</p>
        </div>
        <div style="display:flex; gap:8px;">
          <span class="badge badge-gold" style="font-size:13px; padding:7px 12px;">💎 ${s.gems} Gems</span>
          <span class="badge badge-lavender" style="font-size:13px; padding:7px 12px;">★ ${totalStars} Stars</span>
        </div>
      </div>

      <!-- Seven Keys -->
      <section class="card card-elevated" style="margin-bottom:20px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:14px;">
          <h2 style="font-family:var(--font-display); font-size:20px; color:var(--lavender-deep);">Seven Magical Keys (${s.collectedKeys.length}/7)</h2>
          ${s.collectedKeys.length >= 7 ? '<button class="btn btn-primary btn-sm" id="rew-cert-btn" type="button">📜 Open Master Certificate</button>' : ''}
        </div>
        <div class="keys-strip">
          ${SL.WORLDS.map((w) => {
            const has = s.collectedKeys.includes(w.keyId);
            return `
              <div class="key-slot ${has ? 'collected' : ''}">
                <div class="key-slot-icon">${w.keyIcon}</div>
                <div class="key-slot-name">${w.keyName}</div>
                <div style="font-size:10px; color:var(--muted); margin-top:2px;">${has ? 'Collected' : `World ${w.id}`}</div>
              </div>
            `;
          }).join('')}
        </div>
      </section>

      <!-- Achievements -->
      <section class="card" style="margin-bottom:20px;">
        <h2 style="font-family:var(--font-display); font-size:20px; color:var(--lavender-deep); margin-bottom:14px;">Achievements (${s.achievements.length}/${SL.ACHIEVEMENTS.length})</h2>
        <div class="grid-4">
          ${SL.ACHIEVEMENTS.map((a) => {
            const unlocked = s.achievements.includes(a.id);
            return `
              <div class="card" style="text-align:center; padding:14px; background:${unlocked ? 'var(--gold-soft)' : 'var(--ivory-soft)'}; border-color:${unlocked ? 'var(--gold)' : 'var(--border)'}; opacity:${unlocked ? 1 : 0.65};">
                <div style="font-size:30px; margin-bottom:4px;">${unlocked ? a.icon : '🔒'}</div>
                <div style="font-weight:800; font-size:13.5px;">${a.title}</div>
                <div style="font-size:11.5px; color:var(--muted); margin-top:3px;">${a.desc}</div>
              </div>
            `;
          }).join('')}
        </div>
      </section>

      <!-- Gem Shop -->
      <section class="card card-elevated">
        <h2 style="font-family:var(--font-display); font-size:20px; color:var(--lavender-deep); margin-bottom:14px;">Musical Gem Boutique</h2>
        <div class="grid-3">
          ${SL.SHOP_ITEMS.map((item) => {
            const owned = s.ownedItems.includes(item.id);
            const equipped = (item.kind === 'avatar' && s.equippedAvatar === item.id)
              || (item.kind === 'theme' && s.equippedTheme === item.value);
            return `
              <div class="card" style="background:var(--ivory); display:flex; flex-direction:column; gap:8px;">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                  ${item.kind === 'avatar'
                    ? `<span style="font-size:32px;">${item.emoji}</span>`
                    : `<span style="width:36px;height:36px;border-radius:10px;border:1px solid var(--border-strong);background:${item.swatch};display:inline-block;"></span>`}
                  <span class="badge ${item.kind === 'avatar' ? 'badge-lavender' : 'badge-teal'}">${item.kind === 'avatar' ? 'Avatar' : 'Theme'}</span>
                </div>
                <div style="font-weight:800; font-size:15px;">${item.name}</div>
                <div style="font-size:12.5px; color:var(--muted); flex:1;">${item.desc}</div>
                <button class="btn ${equipped ? 'btn-soft' : (owned ? 'btn-teal' : 'btn-primary')} btn-sm" data-shop-id="${item.id}" type="button" ${equipped ? 'disabled' : ''}>
                  ${equipped ? 'Equipped ✓' : (owned ? 'Equip' : `Unlock • ${item.cost} 💎`)}
                </button>
              </div>
            `;
          }).join('')}
        </div>
      </section>
    `;

    const certBtn = container.querySelector('#rew-cert-btn');
    if (certBtn) certBtn.addEventListener('click', SL.levelRunner.openCertificateModal);
    container.querySelectorAll('[data-shop-id]').forEach((b) => {
      b.addEventListener('click', () => {
        const res = SL.gamification.buyOrEquipShopItem(b.dataset.shopId);
        if (!res.ok) SL.ui.toast(res.msg, 'warn');
        else SL.ui.toast(`Equipped ${res.item.name}!`, 'success');
        SL.ui.refreshHud();
        renderRewards(container);
      });
    });
  }

  function renderDashboard(container) {
    const s = SL.state.get();
    const acc = SL.state.getOverallAccuracy();
    const lv = SL.state.getPlayerLevel();
    const lvProg = SL.state.getLevelXpProgress();
    const avatarItem = SL.SHOP_ITEMS.find((i) => i.id === s.equippedAvatar) || SL.SHOP_ITEMS[0];
    const totalStars = Object.values(s.completedLevels).reduce((sum, l) => sum + (l.stars || 0), 0);
    const recs = SL.gamification.getRecommendedRevisions(4);

    const ragaRows = Object.entries(s.ragaStats)
      .map(([id, st]) => ({
        raga: SL.RAGA_BY_ID[id],
        correct: st.correct,
        total: st.correct + st.wrong,
        pct: Math.round((st.correct / Math.max(1, st.correct + st.wrong)) * 100)
      }))
      .filter((r) => r.raga)
      .sort((a, b) => b.pct - a.pct);

    const strongTopics = ragaRows.filter((r) => r.pct >= 75).slice(0, 3);
    const weakTopics = ragaRows.filter((r) => r.pct < 75).slice(-3);

    container.innerHTML = `
      <div class="section-header">
        <div style="display:flex; align-items:center; gap:16px;">
          <div style="width:68px; height:68px; border-radius:22px; display:grid; place-items:center; font-size:36px; background:var(--gold-soft); border:3px solid var(--gold);">${avatarItem.emoji}</div>
          <div>
            <span class="badge badge-lavender">${s.user.authSource}</span>
            <h1 class="section-title" style="margin-top:4px;">${s.user.displayName}</h1>
            <div style="font-size:13px; color:var(--muted);">Level ${lv} • ${lvProg.inLevel}/${lvProg.target} XP to Level ${lv + 1}</div>
          </div>
        </div>
        <button class="btn btn-soft btn-sm" id="dash-rename-btn" type="button">✏️ Edit Name</button>
      </div>

      <div class="grid-4" style="margin-bottom:20px;">
        <div class="card"><div style="font-size:12px; color:var(--muted); font-weight:700;">TOTAL XP</div><div style="font-size:28px; font-weight:800; color:var(--lavender-deep);">✨ ${s.xp}</div></div>
        <div class="card"><div style="font-size:12px; color:var(--muted); font-weight:700;">LEVELS COMPLETED</div><div style="font-size:28px; font-weight:800; color:var(--teal-deep);">🗺️ ${Object.keys(s.completedLevels).length}/35</div></div>
        <div class="card"><div style="font-size:12px; color:var(--muted); font-weight:700;">OVERALL ACCURACY</div><div style="font-size:28px; font-weight:800; color:var(--green);">🎯 ${acc.pct}%</div></div>
        <div class="card"><div style="font-size:12px; color:var(--muted); font-weight:700;">KEYS &amp; STARS</div><div style="font-size:28px; font-weight:800; color:var(--gold-deep);">🗝️ ${s.collectedKeys.length}/7 • ★${totalStars}</div></div>
      </div>

      <div class="grid-2" style="margin-bottom:20px;">
        <div class="card">
          <h3 style="color:var(--green); margin-bottom:10px;">Strong Ragas</h3>
          ${strongTopics.length ? strongTopics.map((t) => `<div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--border);"><strong>${t.raga.name}</strong><span class="badge badge-green">${t.pct}%</span></div>`).join('') : '<p style="font-size:13px;color:var(--muted);">Play a few challenges to discover your strongest ragas!</p>'}
        </div>
        <div class="card">
          <h3 style="color:var(--rose); margin-bottom:10px;">Topics Requiring Revision</h3>
          ${weakTopics.length ? weakTopics.map((t) => `<div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--border);"><strong>${t.raga.name}</strong><span class="badge badge-rose">${t.pct}%</span></div>`).join('') : '<p style="font-size:13px;color:var(--muted);">No struggling ragas detected yet — keep exploring!</p>'}
        </div>
      </div>

      <div class="card card-elevated">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
          <h3 style="font-family:var(--font-display); font-size:19px; color:var(--lavender-deep);">Raga-Wise Accuracy &amp; Recommendations</h3>
          <span class="badge badge-teal">${s.learnedRagas.length}/20 Learned</span>
        </div>
        <div class="grid-2">
          ${recs.map((item) => `
            <div style="display:flex; justify-content:space-between; align-items:center; padding:10px 12px; border-radius:var(--r-md); background:var(--ivory-soft); border:1px solid var(--border);">
              <div>
                <strong>${item.raga.name}</strong>
                <div style="font-size:12px; color:var(--muted);">${item.reason}${item.acc !== null ? ` • ${item.acc}%` : ''}</div>
              </div>
              <button class="btn btn-royal btn-sm" data-dash-prac="${item.raga.id}" type="button">Practice</button>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    container.querySelector('#dash-rename-btn').addEventListener('click', () => {
      const nextName = prompt('Enter your MUSICKLY Explorer name:', s.user.displayName);
      if (nextName && nextName.trim()) {
        s.user.displayName = nextName.trim().slice(0, 32);
        SL.state.persist();
        renderDashboard(container);
      }
    });
    container.querySelectorAll('[data-dash-prac]').forEach((b) => {
      b.addEventListener('click', () => {
        SL.levelRunner.openQuickPractice('identify-raga', [b.dataset.dashPrac], `Practice: ${SL.RAGA_BY_ID[b.dataset.dashPrac].name}`, 3);
      });
    });
  }

  SL.views = SL.views || {};
  SL.views.daily = renderDaily;
  SL.views.rewards = renderRewards;
  SL.views.dashboard = renderDashboard;
})(window.SwaraLokam);
