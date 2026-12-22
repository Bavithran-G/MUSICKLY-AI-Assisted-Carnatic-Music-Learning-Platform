/* ============================================================
   Authorised Content Management (Admin) View
   - Strictly enforces the 20 approved ragas (blocks unapproved)
   - Manage teacher-approved reference audio URLs
   - Add / Approve / Reject custom musical questions
   - Review player accuracy analytics
   ============================================================ */

window.SwaraLokam = window.SwaraLokam || {};

(function (SL) {
  function renderAdmin(container) {
    const s = SL.state.get();
    const customQs = s.admin.customQuestions || [];
    const acc = SL.state.getOverallAccuracy();

    container.innerHTML = `
      <div class="section-header">
        <div>
          <h1 class="section-title">Admin &amp; Content Management</h1>
          <p class="section-subtitle">Manage approved raga audio URLs, review custom questions, and inspect learning analytics. Unapproved ragas are automatically rejected.</p>
        </div>
        <span class="badge badge-gold">Strict 20-Raga Guard: ACTIVE</span>
      </div>

      <div class="grid-3" style="margin-bottom:20px;">
        <div class="card"><div style="font-size:12px;color:var(--muted);font-weight:700;">APPROVED RAGAS</div><div style="font-size:26px;font-weight:800;color:var(--lavender-deep);">${SL.APPROVED_RAGAS.length} / 20</div></div>
        <div class="card"><div style="font-size:12px;color:var(--muted);font-weight:700;">VERIFIED AUDIO ATTACHED</div><div style="font-size:26px;font-weight:800;color:var(--teal-deep);">${Object.values(SL.AUDIO_REGISTRY).filter(Boolean).length} / 20</div></div>
        <div class="card"><div style="font-size:12px;color:var(--muted);font-weight:700;">GLOBAL ACCURACY</div><div style="font-size:26px;font-weight:800;color:var(--green);">${acc.pct}% <small style="font-size:13px;color:var(--muted);">(${acc.total} ans)</small></div></div>
      </div>

      <div class="grid-2" style="margin-bottom:20px;">
        <!-- Add Custom Question -->
        <section class="card card-elevated">
          <h2 style="font-size:18px; color:var(--lavender-deep); margin-bottom:10px;">Add Custom Musical Question</h2>
          <form id="adm-q-form" style="display:flex; flex-direction:column; gap:10px;">
            <label style="font-size:12px; font-weight:700;">Approved Raga (Strict List)
              <select class="select" id="adm-raga" required style="margin-top:4px;">
                ${SL.APPROVED_RAGAS.map((r) => `<option value="${r.id}">#${r.rank} ${r.name} (${r.type})</option>`).join('')}
              </select>
            </label>
            <label style="font-size:12px; font-weight:700;">Question Prompt
              <input class="input" id="adm-prompt" required placeholder="e.g., Which madhyamam defines Kalyani?" style="margin-top:4px;" />
            </label>
            <div class="grid-2">
              <label style="font-size:12px; font-weight:700;">Correct Answer
                <input class="input" id="adm-ans" required placeholder="e.g., Kalyani" style="margin-top:4px;" />
              </label>
              <label style="font-size:12px; font-weight:700;">Difficulty
                <select class="select" id="adm-diff" style="margin-top:4px;">
                  <option>Easy</option><option>Medium</option><option>Hard</option>
                </select>
              </label>
            </div>
            <label style="font-size:12px; font-weight:700;">Distractor Options (comma-separated)
              <input class="input" id="adm-distractors" required placeholder="e.g., Mohanam, Hindolam, Saveri" style="margin-top:4px;" />
            </label>
            <label style="font-size:12px; font-weight:700;">Musical Explanation
              <input class="input" id="adm-exp" required placeholder="Short explanation shown after answering" style="margin-top:4px;" />
            </label>
            <button class="btn btn-royal btn-sm" type="submit">Add to Review Queue</button>
          </form>
        </section>

        <!-- Attach Verified Reference Audio -->
        <section class="card card-elevated">
          <h2 style="font-size:18px; color:var(--teal-deep); margin-bottom:10px;">Attach Verified Raga Audio URL</h2>
          <p style="font-size:13px; color:var(--muted); margin:0 0 12px;">
            Replace synthesized scale playback for any approved raga with a teacher-approved MP3/OGG recording URL. Leave blank to revert to Web Audio synth.
          </p>
          <form id="adm-audio-form" style="display:flex; flex-direction:column; gap:10px;">
            <label style="font-size:12px; font-weight:700;">Approved Raga
              <select class="select" id="adm-aud-raga" style="margin-top:4px;">
                ${SL.APPROVED_RAGAS.map((r) => `<option value="${r.id}">#${r.rank} ${r.name}${SL.AUDIO_REGISTRY[r.id] ? ' [Audio Linked]' : ''}</option>`).join('')}
              </select>
            </label>
            <label style="font-size:12px; font-weight:700;">Verified Audio File URL
              <input class="input" id="adm-aud-url" type="url" placeholder="https://your-cdn.example/ragas/kalyani.mp3" style="margin-top:4px;" />
            </label>
            <button class="btn btn-teal btn-sm" type="submit">Save Audio Reference</button>
          </form>

          <hr style="border:none; border-top:1px solid var(--border); margin:16px 0;" />
          <h3 style="font-size:14.5px; color:var(--lavender-deep); margin-bottom:8px;">Strict Raga Validator Test</h3>
          <div style="display:flex; gap:8px;">
            <input class="input" id="adm-val-input" placeholder="Try typing any raga name..." />
            <button class="btn btn-soft btn-sm" id="adm-val-btn" type="button">Validate</button>
          </div>
          <div id="adm-val-out" style="font-size:12.5px; margin-top:6px; font-weight:700;"></div>
        </section>
      </div>

      <!-- Custom Questions Approval Queue -->
      <section class="card">
        <h2 style="font-size:18px; color:var(--lavender-deep); margin-bottom:10px;">Custom Question Approval Queue (${customQs.length})</h2>
        ${customQs.length === 0 ? '<p style="font-size:13.5px; color:var(--muted);">No custom questions added yet. Only approved questions appear in gameplay.</p>' : `
          <div style="display:flex; flex-direction:column; gap:10px;">
            ${customQs.map((q) => `
              <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px; padding:12px; border-radius:var(--r-md); background:var(--ivory-soft); border:1px solid var(--border);">
                <div>
                  <span class="badge ${q.approved ? 'badge-green' : 'badge-gold'}">${q.approved ? 'Approved' : 'Pending'}</span>
                  <span class="badge badge-lavender">${SL.RAGA_BY_ID[q.ragaId]?.name || q.ragaId}</span>
                  <strong style="margin-left:6px;">${q.prompt}</strong>
                  <div style="font-size:12px; color:var(--muted); margin-top:2px;">Answer: ${q.answer} • ${q.explanation}</div>
                </div>
                <div style="display:flex; gap:6px;">
                  <button class="btn btn-teal btn-sm" data-adm-toggle="${q.id}" type="button">${q.approved ? 'Unapprove' : 'Approve'}</button>
                  <button class="btn btn-danger btn-sm" data-adm-del="${q.id}" type="button">Delete</button>
                </div>
              </div>
            `).join('')}
          </div>
        `}
      </section>
    `;

    container.querySelector('#adm-q-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const ragaId = container.querySelector('#adm-raga').value;
      if (!SL.assertApprovedRaga(ragaId)) {
        SL.ui.toast('Blocked: Raga is not in the approved 20-raga list.', 'error');
        return;
      }
      const prompt = container.querySelector('#adm-prompt').value.trim();
      const answer = container.querySelector('#adm-ans').value.trim();
      const dist = container.querySelector('#adm-distractors').value.split(',').map((x) => x.trim()).filter(Boolean).slice(0, 3);
      const explanation = container.querySelector('#adm-exp').value.trim();
      const difficulty = container.querySelector('#adm-diff').value;
      const options = [answer, ...dist].sort(() => Math.random() - 0.5).map((v) => ({ value: v, label: v }));

      s.admin.customQuestions.push({
        id: 'cq_' + Date.now(),
        ragaId,
        type: 'raga-detective',
        prompt,
        options,
        answer,
        explanation,
        difficulty,
        approved: false
      });
      SL.state.persist();
      SL.ui.toast('Question added to pending review queue.', 'success');
      renderAdmin(container);
    });

    container.querySelector('#adm-audio-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const ragaId = container.querySelector('#adm-aud-raga').value;
      const url = container.querySelector('#adm-aud-url').value.trim();
      if (!SL.assertApprovedRaga(ragaId)) return;
      if (url) {
        s.admin.customAudioUrls[ragaId] = url;
        SL.AUDIO_REGISTRY[ragaId] = url;
        SL.ui.toast(`Verified audio URL linked for ${SL.RAGA_BY_ID[ragaId].name}.`, 'success');
      } else {
        delete s.admin.customAudioUrls[ragaId];
        delete SL.AUDIO_REGISTRY[ragaId];
        SL.ui.toast(`Reverted ${SL.RAGA_BY_ID[ragaId].name} to Web Audio synth.`, 'warn');
      }
      SL.state.persist();
      renderAdmin(container);
    });

    container.querySelector('#adm-val-btn').addEventListener('click', () => {
      const val = container.querySelector('#adm-val-input').value;
      const match = SL.assertApprovedRaga(val);
      const out = container.querySelector('#adm-val-out');
      if (match) {
        out.style.color = '#1f5f40';
        out.textContent = `✓ APPROVED: #${match.rank} ${match.name} (${match.type}, ${match.difficulty})`;
      } else {
        out.style.color = '#8c2d3d';
        out.textContent = `✗ REJECTED: "${val}" is NOT in the strictly approved 20-raga dataset.`;
      }
    });

    container.querySelectorAll('[data-adm-toggle]').forEach((b) => {
      b.addEventListener('click', () => {
        const q = s.admin.customQuestions.find((x) => x.id === b.dataset.admToggle);
        if (q) q.approved = !q.approved;
        SL.state.persist();
        renderAdmin(container);
      });
    });

    container.querySelectorAll('[data-adm-del]').forEach((b) => {
      b.addEventListener('click', () => {
        s.admin.customQuestions = s.admin.customQuestions.filter((x) => x.id !== b.dataset.admDel);
        SL.state.persist();
        renderAdmin(container);
      });
    });
  }

  SL.views = SL.views || {};
  SL.views.admin = renderAdmin;
})(window.SwaraLokam);
