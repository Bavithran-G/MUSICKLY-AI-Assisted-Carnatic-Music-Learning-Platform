/* ============================================================
   Playable Level Runner, Guardian Battles, Silent Shadow
   7-Shield Finale & SWARA LOKAM MASTER Certificate
   ============================================================ */

window.SwaraLokam = window.SwaraLokam || {};

(function (SL) {
  function openCertificateModal() {
    const s = SL.state.get();
    const acc = SL.state.getOverallAccuracy();
    const dateStr = new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' });
    SL.ui.openModal(`
      <div class="certificate-box">
        <div style="font-size:48px;">👑</div>
        <div style="font-size:12px; font-weight:800; letter-spacing:0.18em; color:var(--gold-deep); text-transform:uppercase;">MUSICKLY • Official Achievement Certificate</div>
        <h2>SWARA LOKAM MASTER</h2>
        <p style="font-size:14px; color:var(--navy-soft); margin:8px 0 18px;">This certifies that</p>
        <div style="font-family:var(--font-display); font-size:26px; font-weight:800; color:var(--lavender-deep); border-bottom:2px solid var(--gold); display:inline-block; padding:0 24px 6px; margin-bottom:16px;">
          ${s.user.displayName}
        </div>
        <p style="font-size:14px; color:var(--navy); max-width:480px; margin:0 auto 18px; line-height:1.6;">
          has conquered all seven magical worlds of <strong>SWARA LOKAM</strong>, defeated the Silent Shadow, collected all 7 Magical Keys, and completed challenges across the <strong>20 approved Carnatic ragas</strong>.
        </p>
        <div style="display:flex; justify-content:center; gap:14px; flex-wrap:wrap; margin-bottom:20px;">
          <span class="badge badge-gold">✨ ${s.xp} XP</span>
          <span class="badge badge-teal">🗝️ ${s.collectedKeys.length}/7 Keys</span>
          <span class="badge badge-green">🎯 ${acc.pct}% Accuracy</span>
          <span class="badge badge-lavender">📅 ${dateStr}</span>
        </div>
        <button class="btn btn-primary" onclick="window.print()" type="button">🖨️ Print Certificate</button>
      </div>
    `, true);
  }

  function runSession({ title, subtitle, world, level, questions, isLevel, dailyMissionId, onClose }) {
    let idx = 0;
    let results = []; // array of booleans
    let hintShown = false;

    const appView = document.getElementById('app-view');

    function renderStep() {
      const q = questions[idx];
      const isFinalBoss = level && level.type === 'final-boss';
      const correctSoFar = results.filter(Boolean).length;

      appView.innerHTML = `
        <div style="max-width:860px; margin:0 auto;">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:12px; margin-bottom:14px;">
            <button class="btn btn-soft btn-sm" id="session-exit-btn" type="button">← Back</button>
            <span class="badge badge-lavender">${subtitle}</span>
          </div>

          <div class="game-stage">
            <div class="stage-header">
              <div>
                <h1 style="font-family:var(--font-display); font-size:22px; color:var(--lavender-deep);">${title}</h1>
                <div style="font-size:12.5px; color:var(--muted);">Challenge ${idx + 1} of ${questions.length} • Score: ${correctSoFar}</div>
              </div>
              <div class="stage-progress-dots" aria-label="Question progress">
                ${questions.map((_, i) => `
                  <span class="stage-dot ${i === idx ? 'current' : (i < results.length ? (results[i] ? 'pass' : 'fail') : '')}"></span>
                `).join('')}
              </div>
            </div>

            ${isFinalBoss ? `
              <div style="text-align:center; background:linear-gradient(135deg,#251b3d,#432f73); color:#fff4cf; border-radius:var(--r-lg); padding:14px; margin-bottom:16px;">
                <div style="font-size:13px; font-weight:800; letter-spacing:0.08em;">🌑 THE SILENT SHADOW — ${7 - correctSoFar} Shields Remaining</div>
                <div class="shields-bar">
                  ${SL.WORLDS.map((w, i) => `
                    <span class="shadow-shield ${results[i] ? 'broken' : ''}">${results[i] ? '✓' : '🛡️'} ${w.keyName.replace(' Key', '')}</span>
                  `).join('')}
                </div>
              </div>
            ` : ''}

            ${world ? `
              <div class="guide-bubble">
                <div class="guide-avatar">${world.guideEmoji}</div>
                <div style="flex:1;">
                  <div class="guide-name">${world.guideName}</div>
                  <div class="guide-text">${hintShown ? `💡 Hint: ${q.hint || 'Replay the audio carefully and compare each swara.'}` : (level && level.type === 'guardian' ? 'Stay calm, listen closely, and prove your mastery to earn this world’s key!' : 'Listen first, take your time — there is no timer. You can replay audio unlimited times!')}</div>
                </div>
                <button class="btn btn-soft btn-sm" id="hint-btn" type="button" ${hintShown ? 'disabled' : ''}>💡 Hint</button>
              </div>
            ` : `
              <div style="display:flex; justify-content:flex-end; margin-bottom:8px;">
                <button class="btn btn-soft btn-sm" id="hint-btn" type="button" ${hintShown ? 'disabled' : ''}>💡 Hint</button>
              </div>
              ${hintShown ? `<div class="card" style="background:var(--gold-soft); padding:10px 14px; margin-bottom:12px; font-size:13.5px; font-weight:600; color:var(--gold-deep);">💡 ${q.hint || 'Replay audio and compare notes carefully.'}</div>` : ''}
            `}

            <div id="activity-mount"></div>
            <div id="feedback-mount"></div>
          </div>
        </div>
      `;

      appView.querySelector('#session-exit-btn').addEventListener('click', () => {
        SL.audio.stopSequence();
        if (onClose) onClose();
        else SL.router.go(isLevel ? 'map' : 'minigames');
      });

      const hintBtn = appView.querySelector('#hint-btn');
      if (hintBtn) {
        hintBtn.addEventListener('click', () => {
          hintShown = true;
          renderStep();
        });
      }

      const mount = appView.querySelector('#activity-mount');
      const fb = appView.querySelector('#feedback-mount');

      SL.minigames.renderActivity(mount, q, (isCorrect, explanation) => {
        results.push(isCorrect);
        const rec = SL.gamification.recordAnswer({
          ragaId: q.ragaId,
          gameType: q.type,
          isCorrect
        });
        SL.ui.refreshHud();

        const isLast = idx === questions.length - 1;
        fb.innerHTML = `
          <div class="feedback-banner ${isCorrect ? 'success' : 'error'}">
            <div style="flex:1; min-width:220px;">
              <div style="font-weight:800; font-size:15px;">${isCorrect ? `✓ Wonderful! +${rec.xpEarned} XP` : '✗ Not quite — great try!'}</div>
              <div style="font-size:13.5px; margin-top:3px;">${explanation}</div>
            </div>
            <button class="btn ${isCorrect ? 'btn-teal' : 'btn-royal'}" id="next-step-btn" type="button">
              ${isLast ? 'See Results →' : 'Next Challenge →'}
            </button>
          </div>
        `;
        fb.querySelector('#next-step-btn').addEventListener('click', () => {
          hintShown = false;
          if (isLast) renderSummary();
          else {
            idx++;
            renderStep();
          }
        });
      });
    }

    function renderSummary() {
      const correctCount = results.filter(Boolean).length;
      const totalCount = questions.length;
      let summary = null;
      let dailyRes = null;

      if (isLevel && level) {
        summary = SL.gamification.completeLevel(level.id, correctCount, totalCount);
      } else if (dailyMissionId && correctCount >= Math.ceil(totalCount * 0.6)) {
        dailyRes = SL.gamification.completeDailyMission(dailyMissionId);
      }
      SL.ui.refreshHud();

      const passed = summary ? summary.passed : (correctCount >= Math.ceil(totalCount * 0.5));
      if (passed) SL.audio.playSfx(summary && summary.newKey ? 'victory' : 'unlock');

      const starsHtml = summary && summary.passed
        ? `<div style="font-size:38px; color:var(--gold); letter-spacing:6px; margin:8px 0;">${'★'.repeat(summary.stars)}${'☆'.repeat(3 - summary.stars)}</div>`
        : '';

      const nextLevel = level ? SL.LEVEL_BY_ID[level.id + 1] : null;
      const canAdvance = nextLevel && SL.state.isLevelUnlocked(nextLevel.id);

      appView.innerHTML = `
        <div style="max-width:680px; margin:20px auto;">
          <div class="card card-elevated" style="text-align:center; padding:34px 26px; border:2px solid ${passed ? 'var(--gold)' : 'var(--rose)'};">
            <div style="font-size:58px;">${summary && summary.newKey ? summary.newKey.icon : (passed ? '🎉' : '🎵')}</div>
            <h1 style="font-family:var(--font-display); font-size:28px; color:var(--lavender-deep); margin-top:8px;">
              ${passed ? (summary && summary.newKey ? `${summary.newKey.name} Collected!` : 'Level Complete!') : 'Keep Practicing!'}
            </h1>
            ${starsHtml}
            <p style="font-size:16px; font-weight:700; color:var(--navy); margin:8px 0;">
              You scored ${correctCount} out of ${totalCount}
              ${summary && summary.isGuardian && !passed ? `<br/><small style="color:var(--rose);">Need at least ${summary.minPass}/${totalCount} to defeat the Guardian and unlock the key.</small>` : ''}
            </p>

            ${summary && summary.passed ? `
              <div style="display:flex; justify-content:center; gap:10px; flex-wrap:wrap; margin:16px 0;">
                <span class="badge badge-gold">✨ +${summary.xpEarned} XP${summary.isReplay ? ' (Replay — base XP already claimed)' : ''}</span>
                <span class="badge badge-teal">💎 +${summary.gemsEarned} Gems</span>
                ${summary.unlockedNextWorld ? `<span class="badge badge-green">🗺️ Unlocked: ${summary.unlockedNextWorld.name}!</span>` : ''}
              </div>
              ${summary.newKey && world ? `<p style="font-size:14.5px; color:var(--navy-soft); max-width:480px; margin:10px auto;">“${world.completionDialogue}”</p>` : ''}
            ` : ''}

            ${dailyRes ? `
              <div style="margin:14px 0;">
                ${dailyRes.already
                  ? '<span class="badge badge-teal">Daily mission already claimed today — great practice!</span>'
                  : `<span class="badge badge-gold">Daily Mission Complete! +${dailyRes.xp} XP &amp; +${dailyRes.gems} 💎</span>`}
              </div>
            ` : ''}

            <div style="display:flex; justify-content:center; flex-wrap:wrap; gap:12px; margin-top:22px;">
              ${summary && level && level.type === 'final-boss' && passed ? `
                <button class="btn btn-primary btn-lg" id="sum-cert-btn" type="button">📜 View Master Certificate</button>
              ` : ''}
              ${canAdvance ? `<button class="btn btn-primary" id="sum-next-btn" type="button">Next Level: ${nextLevel.name} →</button>` : ''}
              <button class="btn btn-soft" id="sum-retry-btn" type="button">↻ Replay</button>
              <button class="btn btn-royal" id="sum-back-btn" type="button">${isLevel ? 'Back to World Map' : (dailyMissionId ? 'Back to Daily' : 'Back to Mini-Games')}</button>
            </div>
          </div>
        </div>
      `;

      const certBtn = appView.querySelector('#sum-cert-btn');
      if (certBtn) certBtn.addEventListener('click', openCertificateModal);
      const nextBtn = appView.querySelector('#sum-next-btn');
      if (nextBtn) nextBtn.addEventListener('click', () => openLevel(nextLevel.id));
      appView.querySelector('#sum-retry-btn').addEventListener('click', () => {
        if (isLevel && level) openLevel(level.id);
        else runSession({ title, subtitle, world, level, questions: questions.map((q) => SL.questions.createQuestion(q.type, world ? world.focusRagas : null)), isLevel, dailyMissionId, onClose });
      });
      appView.querySelector('#sum-back-btn').addEventListener('click', () => {
        if (onClose) onClose();
        else SL.router.go(isLevel ? 'map' : (dailyMissionId ? 'daily' : 'minigames'));
      });
    }

    renderStep();
  }

  function openLevel(levelId) {
    const level = SL.LEVEL_BY_ID[levelId];
    if (!level || !SL.state.isLevelUnlocked(levelId)) {
      SL.ui.toast('Complete the previous level first to unlock this!', 'warn');
      return;
    }
    const world = SL.WORLD_BY_ID[level.worldId];
    const qs = SL.questions.buildLevelQuestions(level);
    runSession({
      title: level.name,
      subtitle: `World ${world.id} • ${world.name}`,
      world,
      level,
      questions: qs,
      isLevel: true
    });
  }

  function openQuickPractice(gameType, ragaIds, title, count = 5, dailyMissionId = null) {
    const qs = ragaIds
      ? Array.from({ length: count }, () => SL.questions.createQuestion(gameType, ragaIds))
      : SL.questions.buildMiniGameSession(gameType, count);
    runSession({
      title: title || 'Practice Session',
      subtitle: dailyMissionId ? 'Daily Challenge' : 'Mini-Game Mode',
      world: null,
      level: null,
      questions: qs,
      isLevel: false,
      dailyMissionId
    });
  }

  SL.levelRunner = {
    openLevel,
    openQuickPractice,
    openCertificateModal
  };
})(window.SwaraLokam);
