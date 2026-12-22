/* ============================================================
   All 15 Distinct Interactive Musical Mini-Game Renderers
   Plus Mini-Games Hub View
   ============================================================ */

window.SwaraLokam = window.SwaraLokam || {};

(function (SL) {
  const ALL_KEYS_ORDER = ['S', 'R1', 'R2', 'G2', 'G3', 'M1', 'M2', 'P', 'D1', 'D2', 'N2', 'N3', 'S2'];

  function renderAudioBar(container, q, extraLabel) {
    if (!q.audioSeq && q.type !== 'rhythm') return '';
    const isSynth = !(q.ragaId && SL.AUDIO_REGISTRY[q.ragaId]);
    const bar = document.createElement('div');
    bar.className = 'audio-controls-bar';
    bar.innerHTML = `
      <button class="btn btn-teal btn-sm" data-audio-play type="button">🔊 Play Audio</button>
      <button class="btn btn-soft btn-sm" data-audio-slow type="button">🐢 Slow (${SL.audio.getSettings().slowMode ? 'ON' : 'OFF'})</button>
      <button class="btn btn-soft btn-sm" data-audio-stop type="button">⏹ Stop</button>
      <span class="audio-source-badge">${isSynth ? '🎹 Synthesized Swara Reference' : '🎙️ Verified Recording'}</span>
      ${extraLabel ? `<span style="font-size:12px; color:var(--teal-deep); font-weight:700;">${extraLabel}</span>` : ''}
    `;
    const playBtn = bar.querySelector('[data-audio-play]');
    const slowBtn = bar.querySelector('[data-audio-slow]');
    const stopBtn = bar.querySelector('[data-audio-stop]');
    playBtn.addEventListener('click', () => {
      SL.audio.ensureContext();
      if (q.type === 'rhythm') {
        SL.audio.playRhythmPattern(q.pattern, {
          onStep: (idx) => {
            container.querySelectorAll('.beat-cell').forEach((c, i) => c.classList.toggle('pulse', i === idx));
          },
          onComplete: () => {
            container.querySelectorAll('.beat-cell').forEach((c) => c.classList.remove('pulse'));
          }
        });
      } else if (q.type === 'identify-raga' && q.targetRaga) {
        SL.audio.playRaga(q.targetRaga, 'both');
      } else {
        SL.audio.playSequence(q.audioSeq, {
          onStep: (idx) => {
            container.querySelectorAll('[data-seq-idx]').forEach((el) => {
              el.classList.toggle('playing', Number(el.dataset.seqIdx) === idx);
            });
          },
          onComplete: () => {
            container.querySelectorAll('[data-seq-idx]').forEach((el) => el.classList.remove('playing'));
          }
        });
      }
    });
    slowBtn.addEventListener('click', () => {
      const next = !SL.audio.getSettings().slowMode;
      SL.audio.configure({ slowMode: next });
      SL.state.get().preferences.slowMode = next;
      SL.state.persist();
      slowBtn.textContent = `🐢 Slow (${next ? 'ON' : 'OFF'})`;
    });
    stopBtn.addEventListener('click', () => SL.audio.stopSequence());
    container.appendChild(bar);
    return bar;
  }

  /**
   * Renders a single interactive activity inside `stageEl`.
   * Calls `onAnswer(isCorrect, explanation)` once resolved.
   */
  function renderActivity(stageEl, q, onAnswer) {
    stageEl.innerHTML = '';
    let resolved = false;

    const promptEl = document.createElement('div');
    promptEl.className = 'question-prompt';
    promptEl.textContent = q.prompt;
    stageEl.appendChild(promptEl);

    if (q.audioSeq || q.type === 'rhythm') {
      renderAudioBar(stageEl, q);
    }

    const body = document.createElement('div');
    stageEl.appendChild(body);

    const resolve = (ok) => {
      if (resolved) return;
      resolved = true;
      SL.audio.stopSequence();
      SL.audio.playSfx(ok ? 'correct' : 'wrong');
      onAnswer(ok, q.explanation || '');
    };

    // 1. MISSING SWARA
    if (q.type === 'missing-swara') {
      body.innerHTML = `
        <div class="swara-strip">
          ${q.sequence.map((code, idx) => idx === q.missingIndex
            ? `<button class="swara-tile missing" data-seq-idx="${idx}" type="button">?</button>`
            : `<button class="swara-tile" data-seq-idx="${idx}" data-play-note="${code}" type="button">${SL.SWARA_META[code].label}</button>`
          ).join('')}
        </div>
        <div class="options-grid">
          ${q.options.map((opt) => `
            <button class="option-btn" data-val="${opt.value}" type="button">
              <span>${opt.label}</span>
              <span style="font-size:12px; color:var(--muted);">🔊</span>
            </button>
          `).join('')}
        </div>
      `;
      body.querySelectorAll('[data-play-note]').forEach((b) => {
        b.addEventListener('click', () => SL.audio.playSwara(b.dataset.playNote));
      });
      body.querySelectorAll('.option-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const val = btn.dataset.val;
          SL.audio.playSwara(val);
          const ok = val === q.answer;
          body.querySelectorAll('.option-btn').forEach((b) => {
            b.disabled = true;
            if (b.dataset.val === q.answer) b.classList.add('correct');
          });
          if (!ok) btn.classList.add('wrong');
          const slot = body.querySelector('.swara-tile.missing');
          if (slot) {
            slot.textContent = SL.SWARA_META[q.answer].label;
            slot.classList.remove('missing');
            slot.classList.add(ok ? 'correct' : 'wrong');
          }
          resolve(ok);
        });
      });
      return;
    }

    // 2. INCORRECT SWARA
    if (q.type === 'incorrect-swara') {
      body.innerHTML = `
        <p style="font-size:13.5px; color:var(--muted); margin:0 0 12px;">Click any swara tile to hear it, then click the ONE note that doesn't belong!</p>
        <div class="swara-strip">
          ${q.brokenSeq.map((code, idx) => `
            <button class="swara-tile" data-seq-idx="${idx}" data-pick-idx="${idx}" type="button">${SL.SWARA_META[code].label}</button>
          `).join('')}
        </div>
      `;
      body.querySelectorAll('[data-pick-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (resolved) return;
          const idx = Number(btn.dataset.pickIdx);
          SL.audio.playSwara(q.brokenSeq[idx]);
          const ok = idx === q.wrongIndex;
          body.querySelectorAll('[data-pick-idx]').forEach((b, i) => {
            b.disabled = true;
            if (i === q.wrongIndex) b.classList.add('correct');
          });
          if (!ok) btn.classList.add('wrong');
          resolve(ok);
        });
      });
      return;
    }

    // 3 & 14. SWARA MEMORY / ECHO
    if (q.type === 'swara-memory' || q.type === 'echo') {
      let userSeq = [];
      const renderMem = () => {
        body.innerHTML = `
          <div style="text-align:center; font-size:13px; color:var(--muted); margin-bottom:10px;">
            Tap <strong>🔊 Play Audio</strong> above to listen, then reproduce the <strong>${q.targetSeq.length}-swara</strong> sequence below:
          </div>
          <div class="swara-strip">
            ${q.targetSeq.map((_, i) => userSeq[i]
              ? `<span class="swara-tile selected">${SL.SWARA_META[userSeq[i]].label}</span>`
              : `<span class="swara-tile missing">${i + 1}</span>`
            ).join('')}
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:8px; justify-content:center; margin-bottom:14px;">
            ${q.palette.map((code) => `
              <button class="btn btn-soft" data-mem-note="${code}" type="button" style="min-width:64px;">${SL.SWARA_META[code].label}</button>
            `).join('')}
          </div>
          <div style="display:flex; justify-content:center; gap:10px;">
            <button class="btn btn-soft btn-sm" id="mem-undo" type="button" ${userSeq.length ? '' : 'disabled'}>↩ Undo</button>
            <button class="btn btn-soft btn-sm" id="mem-clear" type="button" ${userSeq.length ? '' : 'disabled'}>Clear</button>
            <button class="btn btn-primary btn-sm" id="mem-check" type="button" ${userSeq.length === q.targetSeq.length ? '' : 'disabled'}>Check Echo ✓</button>
          </div>
        `;
        body.querySelectorAll('[data-mem-note]').forEach((b) => {
          b.addEventListener('click', () => {
            if (resolved || userSeq.length >= q.targetSeq.length) return;
            const code = b.dataset.memNote;
            SL.audio.playSwara(code);
            userSeq.push(code);
            renderMem();
          });
        });
        body.querySelector('#mem-undo').addEventListener('click', () => { userSeq.pop(); renderMem(); });
        body.querySelector('#mem-clear').addEventListener('click', () => { userSeq = []; renderMem(); });
        body.querySelector('#mem-check').addEventListener('click', () => {
          const ok = userSeq.join(',') === q.targetSeq.join(',');
          resolve(ok);
        });
      };
      renderMem();
      return;
    }

    // 5 & 6. AROHANAM / AVAROHANAM ORDER PUZZLE
    if (q.type === 'arohanam' || q.type === 'avarohanam') {
      let chosen = [];
      const renderOrder = () => {
        const usedIds = new Set(chosen.map((c) => c.tokenId));
        body.innerHTML = `
          <div class="swara-strip">
            ${q.targetSeq.map((_, i) => chosen[i]
              ? `<span class="swara-tile selected">${SL.SWARA_META[chosen[i].code].label}</span>`
              : `<span class="swara-tile missing">${i + 1}</span>`
            ).join('')}
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:8px; justify-content:center; margin-bottom:14px;">
            ${q.tokens.map((tok) => `
              <button class="btn btn-soft" data-tok-id="${tok.tokenId}" data-tok-code="${tok.code}" type="button" ${usedIds.has(tok.tokenId) ? 'disabled style="opacity:0.35;"' : ''}>
                ${SL.SWARA_META[tok.code].label}
              </button>
            `).join('')}
          </div>
          <div style="display:flex; justify-content:center; gap:10px;">
            <button class="btn btn-soft btn-sm" id="ord-undo" type="button" ${chosen.length ? '' : 'disabled'}>↩ Undo</button>
            <button class="btn btn-soft btn-sm" id="ord-reset" type="button" ${chosen.length ? '' : 'disabled'}>Reset</button>
            <button class="btn btn-primary btn-sm" id="ord-check" type="button" ${chosen.length === q.targetSeq.length ? '' : 'disabled'}>Check Scale ✓</button>
          </div>
        `;
        body.querySelectorAll('[data-tok-id]').forEach((b) => {
          b.addEventListener('click', () => {
            if (resolved) return;
            SL.audio.playSwara(b.dataset.tokCode);
            chosen.push({ tokenId: b.dataset.tokId, code: b.dataset.tokCode });
            renderOrder();
          });
        });
        body.querySelector('#ord-undo').addEventListener('click', () => { chosen.pop(); renderOrder(); });
        body.querySelector('#ord-reset').addEventListener('click', () => { chosen = []; renderOrder(); });
        body.querySelector('#ord-check').addEventListener('click', () => {
          const ok = chosen.map((c) => c.code).join(',') === q.targetSeq.join(',');
          resolve(ok);
        });
      };
      renderOrder();
      return;
    }

    // 8. INTERACTIVE CARNATIC PIANO CHALLENGE
    if (q.type === 'piano') {
      let step = 0;
      const renderPiano = () => {
        const nextTarget = q.targetSeq[step];
        body.innerHTML = `
          <div class="swara-strip">
            ${q.targetSeq.map((code, i) => `
              <span class="swara-tile ${i < step ? 'correct' : (i === step ? 'playing' : '')}" data-seq-idx="${i}">
                ${SL.SWARA_META[code].label}
              </span>
            `).join('')}
          </div>
          <div class="keyboard-wrap">
            <div class="piano-keys">
              ${ALL_KEYS_ORDER.map((code) => {
                const m = SL.SWARA_META[code];
                const isHint = code === nextTarget && !resolved;
                return `
                  <button class="piano-key ${m.isVariant ? 'variant' : ''} ${isHint ? 'target-hint' : ''}"
                          data-key-code="${code}" type="button">
                    <span>${m.label}</span>
                    <small>${m.display}</small>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
          <div style="text-align:center; font-size:12.5px; color:var(--muted);">
            Tap the glowing teal key (${nextTarget ? SL.SWARA_META[nextTarget].full : 'Done!'}) • Progress: ${step}/${q.targetSeq.length}
          </div>
        `;
        body.querySelectorAll('[data-key-code]').forEach((k) => {
          k.addEventListener('click', () => {
            if (resolved) return;
            const code = k.dataset.keyCode;
            SL.audio.playSwara(code, 0.45);
            k.classList.add('active');
            setTimeout(() => k.classList.remove('active'), 160);
            if (code === q.targetSeq[step]) {
              step++;
              if (step >= q.targetSeq.length) {
                renderPiano();
                resolve(true);
              } else {
                renderPiano();
              }
            } else {
              SL.ui.toast(`Oops! Listen for ${SL.SWARA_META[q.targetSeq[step]].label} (${SL.SWARA_META[q.targetSeq[step]].display}). Try again!`, 'warn');
            }
          });
        });
      };
      renderPiano();
      return;
    }

    // 9. RHYTHM CHALLENGE
    if (q.type === 'rhythm') {
      let userBeats = [];
      const renderRhythm = () => {
        body.innerHTML = `
          <div style="text-align:center; font-size:13px; font-weight:700; color:var(--teal-deep); margin-bottom:10px;">
            ${q.rhythmName} • ${q.pattern.length} Beats
          </div>
          <div class="rhythm-row">
            ${q.pattern.map((syl, i) => `
              <div class="beat-cell ${syl === 'TA' || syl === 'TOM' ? 'accent' : ''}">
                <span style="font-size:10px; color:var(--muted);">Beat ${i + 1}</span>
                <span>${userBeats[i] ? userBeats[i] : '?'}</span>
              </div>
            `).join('')}
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:10px; justify-content:center; margin-bottom:16px;">
            ${['TA', 'DHI', 'TOM', 'NAM', 'REST'].map((syl) => `
              <button class="drum-pad-btn ${syl === 'REST' ? 'rest' : ''}" data-beat="${syl}" type="button" style="padding:14px 20px; font-size:15px;">
                ${syl === 'REST' ? '🤫 REST' : `🥁 ${syl}`}
              </button>
            `).join('')}
          </div>
          <div style="display:flex; justify-content:center; gap:10px;">
            <button class="btn btn-soft btn-sm" id="rhy-undo" type="button" ${userBeats.length ? '' : 'disabled'}>↩ Undo</button>
            <button class="btn btn-soft btn-sm" id="rhy-clear" type="button" ${userBeats.length ? '' : 'disabled'}>Clear</button>
            <button class="btn btn-primary btn-sm" id="rhy-check" type="button" ${userBeats.length === q.pattern.length ? '' : 'disabled'}>Check Tala ✓</button>
          </div>
        `;
        body.querySelectorAll('[data-beat]').forEach((b) => {
          b.addEventListener('click', () => {
            if (resolved || userBeats.length >= q.pattern.length) return;
            const syl = b.dataset.beat;
            SL.audio.playBeat(syl);
            userBeats.push(syl);
            renderRhythm();
          });
        });
        body.querySelector('#rhy-undo').addEventListener('click', () => { userBeats.pop(); renderRhythm(); });
        body.querySelector('#rhy-clear').addEventListener('click', () => { userBeats = []; renderRhythm(); });
        body.querySelector('#rhy-check').addEventListener('click', () => {
          const ok = userBeats.join(',') === q.pattern.join(',');
          resolve(ok);
        });
      };
      renderRhythm();
      return;
    }

    // 10. MATCH THE PAIRS
    if (q.type === 'match-pairs') {
      const rightItems = [...q.pairs].sort(() => Math.random() - 0.5);
      let selLeft = null;
      const matchedIds = new Set();
      let mistakes = 0;

      const renderMatch = () => {
        body.innerHTML = `
          <div class="match-grid">
            <div class="match-col">
              ${q.pairs.map((p) => `
                <button class="match-item ${matchedIds.has(p.leftId) ? 'matched' : (selLeft === p.leftId ? 'selected' : '')}"
                        data-left="${p.leftId}" type="button" ${matchedIds.has(p.leftId) ? 'disabled' : ''}>
                  ${matchedIds.has(p.leftId) ? '✓ ' : ''}${p.left}
                </button>
              `).join('')}
            </div>
            <div class="match-col">
              ${rightItems.map((p) => `
                <button class="match-item ${matchedIds.has(p.rightId) ? 'matched' : ''}"
                        data-right="${p.rightId}" type="button" ${matchedIds.has(p.rightId) ? 'disabled' : ''}>
                  ${matchedIds.has(p.rightId) ? '✓ ' : ''}${p.right}
                </button>
              `).join('')}
            </div>
          </div>
          <div style="text-align:center; font-size:12.5px; color:var(--muted);">
            Matched: ${matchedIds.size}/${q.pairs.length} • Mistakes: ${mistakes}
          </div>
        `;
        body.querySelectorAll('[data-left]').forEach((b) => {
          b.addEventListener('click', () => {
            if (resolved) return;
            selLeft = b.dataset.left;
            const r = SL.RAGA_BY_ID[selLeft];
            if (r) SL.audio.playSequence(r.arohanam.slice(0, 4), { stepMs: 220 });
            renderMatch();
          });
        });
        body.querySelectorAll('[data-right]').forEach((b) => {
          b.addEventListener('click', () => {
            if (resolved || !selLeft) return;
            const rId = b.dataset.right;
            if (selLeft === rId) {
              matchedIds.add(rId);
              SL.audio.playSfx('click');
              selLeft = null;
              renderMatch();
              if (matchedIds.size === q.pairs.length) {
                resolve(mistakes <= 2);
              }
            } else {
              mistakes++;
              b.classList.add('wrong');
              SL.audio.playSfx('wrong');
              setTimeout(() => {
                b.classList.remove('wrong');
                renderMatch();
              }, 350);
            }
          });
        });
      };
      renderMatch();
      return;
    }

    // 11. MUSICAL TREASURE HUNT
    if (q.type === 'treasure-hunt') {
      body.innerHTML = `
        <div class="card" style="background:var(--gold-soft); border-color:rgba(212,155,53,0.4); margin-bottom:14px; font-weight:700; color:var(--gold-deep);">
          🧭 Clue: ${q.clue}
        </div>
        <div class="treasure-scene">
          ${q.chests.map((c, i) => `
            <button class="clue-chest" data-chest="${c.id}" type="button">
              <div style="font-size:38px; margin-bottom:6px;">🧰</div>
              <div style="font-weight:800; font-size:15px;">Chest ${i + 1}</div>
              <div style="font-size:12px; color:var(--navy-soft); margin-top:4px;">${c.mood}</div>
              <div style="font-size:11.5px; color:var(--muted); margin-top:4px; font-weight:600;">${c.scale}</div>
            </button>
          `).join('')}
        </div>
      `;
      body.querySelectorAll('[data-chest]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (resolved) return;
          const ok = btn.dataset.chest === q.answer;
          btn.classList.add(ok ? 'opened' : 'wrong');
          btn.querySelector('div').textContent = ok ? '💎' : '💨';
          resolve(ok);
        });
      });
      return;
    }

    // 4, 7, 12, 13. IDENTIFY RAGA / DETECTIVE / COMPARE / DOOR PUZZLE
    if (q.type === 'raga-detective' && q.clues) {
      const box = document.createElement('div');
      box.className = 'card';
      box.style.cssText = 'background:var(--lavender-soft); margin-bottom:14px; padding:14px 18px;';
      box.innerHTML = `<ul style="margin:0; padding-left:18px; display:flex; flex-direction:column; gap:5px; font-size:14px; font-weight:600;">
        ${q.clues.map((c) => `<li>${c}</li>`).join('')}
      </ul>`;
      body.appendChild(box);
    }

    if (q.type === 'door-puzzle' && q.inscription) {
      const door = document.createElement('div');
      door.style.cssText = 'text-align:center; padding:22px; margin-bottom:16px; border-radius:var(--r-lg); background:linear-gradient(155deg,#38275e,#5d4694); color:#fff4cf; border:3px solid #d49b35;';
      door.innerHTML = `
        <div style="font-size:36px;">🚪</div>
        <div style="font-size:11px; letter-spacing:0.14em; text-transform:uppercase; opacity:0.8; margin:4px 0;">Carved Inscription</div>
        <div style="font-family:var(--font-display); font-size:22px; font-weight:800; letter-spacing:0.06em;">${q.inscription}</div>
      `;
      body.appendChild(door);
    }

    if (q.type === 'raga-compare' && q.ragaA && q.ragaB) {
      const cmp = document.createElement('div');
      cmp.className = 'grid-2';
      cmp.style.marginBottom = '14px';
      cmp.innerHTML = `
        <div class="raga-scale-box">
          <strong style="color:var(--lavender-deep);">${q.ragaA.name}</strong>
          <div style="margin-top:4px;">Aro: <b>${SL.formatSwaras(q.ragaA.arohanam)}</b></div>
          <div>Ava: <b>${SL.formatSwaras(q.ragaA.avarohanam)}</b></div>
        </div>
        <div class="raga-scale-box">
          <strong style="color:var(--teal-deep);">${q.ragaB.name}</strong>
          <div style="margin-top:4px;">Aro: <b>${SL.formatSwaras(q.ragaB.arohanam)}</b></div>
          <div>Ava: <b>${SL.formatSwaras(q.ragaB.avarohanam)}</b></div>
        </div>
      `;
      body.appendChild(cmp);
    }

    const optsWrap = document.createElement('div');
    optsWrap.className = 'options-grid';
    optsWrap.innerHTML = q.options.map((o) => `
      <button class="option-btn" data-opt="${o.value}" type="button">
        <span>
          <div>${o.label}</div>
          ${o.sub ? `<small style="color:var(--muted); font-weight:600;">${o.sub}</small>` : ''}
        </span>
      </button>
    `).join('');
    body.appendChild(optsWrap);

    optsWrap.querySelectorAll('.option-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (resolved) return;
        const ok = btn.dataset.opt === q.answer;
        optsWrap.querySelectorAll('.option-btn').forEach((b) => {
          b.disabled = true;
          if (b.dataset.opt === q.answer) b.classList.add('correct');
        });
        if (!ok) btn.classList.add('wrong');
        resolve(ok);
      });
    });
  }

  /**
   * Mini-Games Hub View (all 15 games directly playable)
   */
  function renderMiniGamesHub(container) {
    container.innerHTML = `
      <div class="section-header">
        <div>
          <h1 class="section-title">Musical Mini-Games</h1>
          <p class="section-subtitle">Fifteen distinct interactive Carnatic game modes — play freely anytime to earn XP, gems, and sharpen your ear.</p>
        </div>
        <span class="badge badge-teal">15 Unique Interactions</span>
      </div>

      <div class="grid-3">
        ${SL.MINI_GAMES_CATALOG.map((g) => `
          <div class="minigame-card">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <span style="font-size:30px;">${g.icon}</span>
              <span class="badge badge-lavender">Game ${g.num}</span>
            </div>
            <h3 style="font-size:16px; color:var(--navy);">${g.title}</h3>
            <p style="font-size:13px; color:var(--muted); margin:0; flex:1;">${g.desc}</p>
            <button class="btn btn-royal btn-sm" data-launch-mg="${g.id}" type="button" style="margin-top:8px;">Play Now →</button>
          </div>
        `).join('')}
      </div>
    `;

    container.querySelectorAll('[data-launch-mg]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const gId = btn.dataset.launchMg;
        const meta = SL.MINI_GAMES_CATALOG.find((x) => x.id === gId);
        SL.levelRunner.openQuickPractice(gId, null, `${meta.icon} ${meta.title}`, 5);
      });
    });
  }

  SL.minigames = { renderActivity };
  SL.views = SL.views || {};
  SL.views.minigames = renderMiniGamesHub;
})(window.SwaraLokam);
