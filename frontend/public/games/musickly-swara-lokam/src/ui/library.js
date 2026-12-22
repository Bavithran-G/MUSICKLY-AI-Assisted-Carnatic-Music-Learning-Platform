/* ============================================================
   Interactive Raga Library (EXACTLY 20 Approved Ragas)
   Search, Filter, Sort, Favorites, Detail Modal & Comparison Tool
   ============================================================ */

window.SwaraLokam = window.SwaraLokam || {};

(function (SL) {
  let subTab = 'browse'; // 'browse' | 'compare'
  let searchQ = '';
  let typeFilter = 'all';
  let diffFilter = 'all';
  let sortBy = 'rank';
  let favOnly = false;
  let cmpA = 'shankarabharanam';
  let cmpB = 'kalyani';

  function openRagaDetail(ragaId) {
    const r = SL.RAGA_BY_ID[ragaId];
    if (!r) return;
    const s = SL.state.get();
    const st = s.ragaStats[r.id];
    const acc = st && (st.correct + st.wrong) > 0 ? Math.round((st.correct / (st.correct + st.wrong)) * 100) : null;
    const isSynth = !SL.AUDIO_REGISTRY[r.id];

    SL.ui.openModal(`
      <div>
        <div style="display:flex; gap:6px; flex-wrap:wrap; margin-bottom:8px;">
          <span class="badge badge-lavender">Rank #${r.rank}</span>
          <span class="badge ${r.type === 'Melakarta' ? 'badge-gold' : 'badge-teal'}">${r.type}</span>
          <span class="badge badge-sky">${r.difficulty}</span>
          ${r.bhashanga ? '<span class="badge badge-rose">Bhashanga</span>' : ''}
          ${r.vakra ? '<span class="badge badge-lavender">Vakra</span>' : ''}
        </div>
        <h2 style="font-family:var(--font-display); font-size:26px; color:var(--lavender-deep);">${r.name}</h2>
        <div style="font-size:13px; color:var(--muted); margin-bottom:14px;">${r.fullName} • ${r.parentMelakarta} • ${r.structureType}</div>

        <div class="raga-scale-box" style="margin-bottom:14px; font-size:14px;">
          <div class="raga-scale-line"><span class="raga-scale-label">Arohanam</span><span class="raga-scale-notes">${SL.formatSwaras(r.arohanam)}</span></div>
          <div class="raga-scale-line"><span class="raga-scale-label">Avarohanam</span><span class="raga-scale-notes">${SL.formatSwaras(r.avarohanam)}</span></div>
        </div>

        <div style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:14px; align-items:center;">
          <button class="btn btn-teal btn-sm" id="det-play-both" type="button">🔊 Play Full Scale</button>
          <button class="btn btn-soft btn-sm" id="det-play-aro" type="button">↗ Arohanam</button>
          <button class="btn btn-soft btn-sm" id="det-play-ava" type="button">↘ Avarohanam</button>
          <span class="audio-source-badge">${isSynth ? '🎹 Synthesized Reference' : '🎙️ Verified Audio'}</span>
        </div>

        <p style="font-size:14px; margin:0 0 8px;"><strong>English:</strong> ${r.explanationEn}</p>
        <p style="font-size:13.5px; margin:0 0 12px; color:var(--navy-soft);" class="tamil"><strong>தமிழ்:</strong> ${r.explanationTa}</p>

        <div class="card" style="background:var(--gold-soft); border-color:rgba(212,155,53,0.35); margin-bottom:12px; padding:12px 14px;">
          <div style="font-size:12px; font-weight:800; color:var(--gold-deep);">✨ Gamaka &amp; Listening Note</div>
          <div style="font-size:13px; margin-top:3px;">${r.gamakaNote}</div>
        </div>

        <div style="margin-bottom:14px;">
          <div style="font-size:12px; font-weight:800; color:var(--lavender-deep); text-transform:uppercase; margin-bottom:6px;">Verified Classical Compositions</div>
          <ul style="margin:0; padding-left:18px; font-size:13.5px;">
            ${r.compositions.map((c) => `<li><strong>${c.title}</strong> — ${c.composer}</li>`).join('')}
          </ul>
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; border-top:1px solid var(--border); padding-top:14px;">
          <span style="font-size:12.5px; color:var(--muted); font-weight:700;">
            Your accuracy: ${acc !== null ? `${acc}% (${st.correct}/${st.correct + st.wrong})` : 'Not practiced yet'}
          </span>
          <button class="btn btn-primary btn-sm" id="det-practice-btn" type="button">Start Practice →</button>
        </div>
      </div>
    `, true);

    document.getElementById('det-play-both').addEventListener('click', () => SL.audio.playRaga(r, 'both'));
    document.getElementById('det-play-aro').addEventListener('click', () => SL.audio.playRaga(r, 'arohanam'));
    document.getElementById('det-play-ava').addEventListener('click', () => SL.audio.playRaga(r, 'avarohanam'));
    document.getElementById('det-practice-btn').addEventListener('click', () => {
      SL.ui.closeModal();
      SL.levelRunner.openQuickPractice('identify-raga', [r.id], `Practice: ${r.name}`, 3);
    });
  }

  function renderLibrary(container, params) {
    if (params && params.tab) subTab = params.tab;
    const s = SL.state.get();

    container.innerHTML = `
      <div class="section-header">
        <div>
          <h1 class="section-title">Approved Raga Library</h1>
          <p class="section-subtitle">Exactly 20 verified Carnatic ragas — search, filter, favorite, listen, and compare any two ragas side by side.</p>
        </div>
        <div style="display:flex; gap:8px;">
          <button class="btn ${subTab === 'browse' ? 'btn-royal' : 'btn-soft'} btn-sm" id="lib-tab-browse" type="button">📚 Browse 20 Ragas</button>
          <button class="btn ${subTab === 'compare' ? 'btn-royal' : 'btn-soft'} btn-sm" id="lib-tab-compare" type="button">⚖️ Compare Ragas</button>
        </div>
      </div>
      <div id="lib-content"></div>
    `;

    container.querySelector('#lib-tab-browse').addEventListener('click', () => { subTab = 'browse'; renderLibrary(container); });
    container.querySelector('#lib-tab-compare').addEventListener('click', () => { subTab = 'compare'; renderLibrary(container); });

    const out = container.querySelector('#lib-content');

    if (subTab === 'compare') {
      const a = SL.RAGA_BY_ID[cmpA] || SL.APPROVED_RAGAS[0];
      const b = SL.RAGA_BY_ID[cmpB] || SL.APPROVED_RAGAS[1];
      const setA = new Set(SL.getUniqueSwaras(a));
      const setB = new Set(SL.getUniqueSwaras(b));
      const allOrder = ['S', 'R1', 'R2', 'G2', 'G3', 'M1', 'M2', 'P', 'D1', 'D2', 'N2', 'N3'];
      const common = allOrder.filter((k) => setA.has(k) && setB.has(k));
      const onlyA = allOrder.filter((k) => setA.has(k) && !setB.has(k));
      const onlyB = allOrder.filter((k) => !setA.has(k) && setB.has(k));

      out.innerHTML = `
        <div class="card card-elevated" style="margin-bottom:18px;">
          <div class="grid-2" style="margin-bottom:16px;">
            <div>
              <label style="font-size:12px; font-weight:800; color:var(--lavender-deep);">First Raga</label>
              <select class="select" id="cmp-sel-a" style="margin-top:4px;">
                ${SL.APPROVED_RAGAS.map((r) => `<option value="${r.id}" ${r.id === a.id ? 'selected' : ''}>#${r.rank} ${r.name} (${r.type})</option>`).join('')}
              </select>
            </div>
            <div>
              <label style="font-size:12px; font-weight:800; color:var(--teal-deep);">Second Raga</label>
              <select class="select" id="cmp-sel-b" style="margin-top:4px;">
                ${SL.APPROVED_RAGAS.map((r) => `<option value="${r.id}" ${r.id === b.id ? 'selected' : ''}>#${r.rank} ${r.name} (${r.type})</option>`).join('')}
              </select>
            </div>
          </div>

          <div class="grid-2" style="margin-bottom:18px;">
            <div class="card" style="background:var(--lavender-soft); border-color:rgba(109,85,166,0.35);">
              <h3 style="font-family:var(--font-display); color:var(--lavender-deep);">${a.name}</h3>
              <div style="font-size:12px; font-weight:700; margin:4px 0 8px;">${a.type} • ${a.difficulty} • ${a.parentMelakarta}</div>
              <div style="font-size:13px;">Aro: <strong>${SL.formatSwaras(a.arohanam)}</strong></div>
              <div style="font-size:13px; margin-bottom:10px;">Ava: <strong>${SL.formatSwaras(a.avarohanam)}</strong></div>
              <button class="btn btn-royal btn-sm" id="cmp-play-a" type="button">🔊 Play ${a.name}</button>
            </div>
            <div class="card" style="background:var(--teal-soft); border-color:rgba(43,140,142,0.35);">
              <h3 style="font-family:var(--font-display); color:var(--teal-deep);">${b.name}</h3>
              <div style="font-size:12px; font-weight:700; margin:4px 0 8px;">${b.type} • ${b.difficulty} • ${b.parentMelakarta}</div>
              <div style="font-size:13px;">Aro: <strong>${SL.formatSwaras(b.arohanam)}</strong></div>
              <div style="font-size:13px; margin-bottom:10px;">Ava: <strong>${SL.formatSwaras(b.avarohanam)}</strong></div>
              <button class="btn btn-teal btn-sm" id="cmp-play-b" type="button">🔊 Play ${b.name}</button>
            </div>
          </div>

          <div style="display:flex; flex-direction:column; gap:12px;">
            <div>
              <div style="font-size:12.5px; font-weight:800; color:#1f5f40; margin-bottom:6px;">Common Swaras (${common.length})</div>
              <div class="swara-matrix">${common.map((k) => `<span class="swara-pill common">${SL.SWARA_META[k].label} • ${SL.SWARA_META[k].display}</span>`).join('')}</div>
            </div>
            <div class="grid-2">
              <div>
                <div style="font-size:12.5px; font-weight:800; color:var(--lavender-deep); margin-bottom:6px;">Only in ${a.name} (${onlyA.length})</div>
                <div class="swara-matrix">${onlyA.length ? onlyA.map((k) => `<span class="swara-pill only-a">${SL.SWARA_META[k].label} • ${SL.SWARA_META[k].display}</span>`).join('') : '<span style="font-size:12.5px; color:var(--muted);">None (same swara set!)</span>'}</div>
              </div>
              <div>
                <div style="font-size:12.5px; font-weight:800; color:var(--teal-deep); margin-bottom:6px;">Only in ${b.name} (${onlyB.length})</div>
                <div class="swara-matrix">${onlyB.length ? onlyB.map((k) => `<span class="swara-pill only-b">${SL.SWARA_META[k].label} • ${SL.SWARA_META[k].display}</span>`).join('') : '<span style="font-size:12.5px; color:var(--muted);">None (same swara set!)</span>'}</div>
              </div>
            </div>
          </div>
        </div>
      `;

      out.querySelector('#cmp-sel-a').addEventListener('change', (e) => { cmpA = e.target.value; renderLibrary(container); });
      out.querySelector('#cmp-sel-b').addEventListener('change', (e) => { cmpB = e.target.value; renderLibrary(container); });
      out.querySelector('#cmp-play-a').addEventListener('click', () => SL.audio.playRaga(a, 'both'));
      out.querySelector('#cmp-play-b').addEventListener('click', () => SL.audio.playRaga(b, 'both'));
      return;
    }

    // Browse 20 approved ragas
    let list = SL.APPROVED_RAGAS.filter((r) => {
      if (typeFilter !== 'all' && r.type !== typeFilter) return false;
      if (diffFilter !== 'all' && r.difficulty !== diffFilter) return false;
      if (favOnly && !s.favoriteRagas.includes(r.id)) return false;
      if (searchQ.trim()) {
        const q = searchQ.trim().toLowerCase();
        return r.name.toLowerCase().includes(q)
          || r.fullName.toLowerCase().includes(q)
          || r.parentMelakarta.toLowerCase().includes(q)
          || r.compositions.some((c) => c.title.toLowerCase().includes(q) || c.composer.toLowerCase().includes(q));
      }
      return true;
    });

    if (sortBy === 'name') list.sort((a, b) => a.name.localeCompare(b.name));
    else if (sortBy === 'diff') {
      const ord = { Easy: 1, Medium: 2, Hard: 3 };
      list.sort((a, b) => ord[a.difficulty] - ord[b.difficulty] || a.rank - b.rank);
    } else {
      list.sort((a, b) => a.rank - b.rank);
    }

    out.innerHTML = `
      <div class="filter-bar">
        <input class="input" id="lib-search" type="search" placeholder="Search raga, composer, or kriti..." value="${searchQ}" />
        <select class="select" id="lib-type">
          <option value="all" ${typeFilter === 'all' ? 'selected' : ''}>All Types</option>
          <option value="Melakarta" ${typeFilter === 'Melakarta' ? 'selected' : ''}>Melakarta (8)</option>
          <option value="Janya" ${typeFilter === 'Janya' ? 'selected' : ''}>Janya (12)</option>
        </select>
        <select class="select" id="lib-diff">
          <option value="all" ${diffFilter === 'all' ? 'selected' : ''}>All Difficulties</option>
          <option value="Easy" ${diffFilter === 'Easy' ? 'selected' : ''}>Easy</option>
          <option value="Medium" ${diffFilter === 'Medium' ? 'selected' : ''}>Medium</option>
          <option value="Hard" ${diffFilter === 'Hard' ? 'selected' : ''}>Hard</option>
        </select>
        <select class="select" id="lib-sort">
          <option value="rank" ${sortBy === 'rank' ? 'selected' : ''}>Sort by Rank</option>
          <option value="name" ${sortBy === 'name' ? 'selected' : ''}>Sort by Name</option>
          <option value="diff" ${sortBy === 'diff' ? 'selected' : ''}>Sort by Difficulty</option>
        </select>
        <button class="btn ${favOnly ? 'btn-primary' : 'btn-soft'} btn-sm" id="lib-fav-only" type="button">♥ Favorites</button>
      </div>

      <div style="font-size:12.5px; color:var(--muted); margin-bottom:12px;">Showing ${list.length} of 20 approved ragas</div>

      <div class="grid-3">
        ${list.map((r) => {
          const isFav = s.favoriteRagas.includes(r.id);
          const isLearned = s.learnedRagas.includes(r.id);
          return `
            <article class="raga-card ${isLearned ? 'learned' : ''}">
              <div style="display:flex; justify-content:space-between; align-items:flex-start;">
                <span class="badge badge-lavender">#${r.rank} • ${r.type}</span>
                <button class="icon-btn" data-fav="${r.id}" type="button" title="Toggle Favorite" style="width:30px;height:30px;font-size:14px;${isFav ? 'color:#c95d6e;border-color:#c95d6e;' : ''}">
                  ${isFav ? '♥' : '♡'}
                </button>
              </div>
              <div>
                <h3 style="font-family:var(--font-display); font-size:18px; color:var(--lavender-deep);">${r.name}</h3>
                <div style="font-size:12px; color:var(--muted);">${r.difficulty} • ${r.structureType}</div>
              </div>
              <div class="raga-scale-box">
                <div class="raga-scale-line"><span class="raga-scale-label">Aro</span><span class="raga-scale-notes">${SL.formatSwaras(r.arohanam)}</span></div>
                <div class="raga-scale-line"><span class="raga-scale-label">Ava</span><span class="raga-scale-notes">${SL.formatSwaras(r.avarohanam)}</span></div>
              </div>
              <div style="display:flex; gap:6px; flex-wrap:wrap; margin-top:auto;">
                <button class="btn btn-teal btn-sm" data-lib-play="${r.id}" type="button">🔊 Play</button>
                <button class="btn btn-soft btn-sm" data-lib-detail="${r.id}" type="button">Details</button>
                <button class="btn btn-royal btn-sm" data-lib-prac="${r.id}" type="button">Practice</button>
              </div>
            </article>
          `;
        }).join('')}
      </div>
    `;

    const searchInput = out.querySelector('#lib-search');
    searchInput.addEventListener('input', (e) => {
      searchQ = e.target.value;
      const pos = e.target.selectionStart;
      renderLibrary(container);
      const nextInput = container.querySelector('#lib-search');
      if (nextInput) {
        nextInput.focus();
        try { nextInput.setSelectionRange(pos, pos); } catch (err) {}
      }
    });
    out.querySelector('#lib-type').addEventListener('change', (e) => { typeFilter = e.target.value; renderLibrary(container); });
    out.querySelector('#lib-diff').addEventListener('change', (e) => { diffFilter = e.target.value; renderLibrary(container); });
    out.querySelector('#lib-sort').addEventListener('change', (e) => { sortBy = e.target.value; renderLibrary(container); });
    out.querySelector('#lib-fav-only').addEventListener('click', () => { favOnly = !favOnly; renderLibrary(container); });

    out.querySelectorAll('[data-fav]').forEach((b) => {
      b.addEventListener('click', () => { SL.gamification.toggleFavoriteRaga(b.dataset.fav); renderLibrary(container); });
    });
    out.querySelectorAll('[data-lib-play]').forEach((b) => {
      b.addEventListener('click', () => SL.audio.playRaga(SL.RAGA_BY_ID[b.dataset.libPlay], 'both'));
    });
    out.querySelectorAll('[data-lib-detail]').forEach((b) => {
      b.addEventListener('click', () => openRagaDetail(b.dataset.libDetail));
    });
    out.querySelectorAll('[data-lib-prac]').forEach((b) => {
      b.addEventListener('click', () => {
        const r = SL.RAGA_BY_ID[b.dataset.libPrac];
        SL.levelRunner.openQuickPractice('missing-swara', [r.id], `Practice: ${r.name}`, 3);
      });
    });
  }

  SL.views = SL.views || {};
  SL.views.library = renderLibrary;
})(window.SwaraLokam);
