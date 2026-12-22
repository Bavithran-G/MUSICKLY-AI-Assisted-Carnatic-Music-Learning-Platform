/* ============================================================
   Musical Question & Activity Generator
   Supports ALL 15 distinct interactive mini-games.
   Strictly draws ONLY from the 20 approved ragas.
   ============================================================ */

window.SwaraLokam = window.SwaraLokam || {};

(function (SL) {
  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }
  function shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function getRagaPool(ragaIds) {
    const base = (ragaIds && ragaIds.length)
      ? ragaIds.map((id) => SL.RAGA_BY_ID[id]).filter(Boolean)
      : [...SL.APPROVED_RAGAS];
    return base.length ? base : [...SL.APPROVED_RAGAS];
  }

  function pickDistractorRagas(target, pool, count = 3) {
    const all = shuffle(SL.APPROVED_RAGAS.filter((r) => r.id !== target.id));
    const preferred = shuffle(pool.filter((r) => r.id !== target.id));
    const chosen = [];
    for (const r of [...preferred, ...all]) {
      if (chosen.length >= count) break;
      if (!chosen.some((c) => c.id === r.id)) chosen.push(r);
    }
    return chosen;
  }

  const RHYTHM_PATTERNS = [
    { name: 'Adi Tala – Simple Pulse', pattern: ['TA', 'DHI', 'TOM', 'NAM'], missingIdx: 2, beats: 4 },
    { name: 'Adi Tala – Chatusra Walk', pattern: ['TA', 'TA', 'TOM', 'DHI'], missingIdx: 1, beats: 4 },
    { name: 'Rupaka Feel – 3 Beats', pattern: ['TA', 'DHI', 'TOM'], missingIdx: 1, beats: 3 },
    { name: 'Misra Accent – 5 Beats', pattern: ['TA', 'DHI', 'TA', 'TOM', 'NAM'], missingIdx: 3, beats: 5 },
    { name: 'Forest Call – Echo Beat', pattern: ['TOM', 'REST', 'TA', 'DHI'], missingIdx: 2, beats: 4 },
    { name: 'Temple Bells – 4 Beats', pattern: ['NAM', 'TA', 'DHI', 'TOM'], missingIdx: 0, beats: 4 }
  ];

  const ALL_SWARA_VARIANTS = ['R1', 'R2', 'G2', 'G3', 'M1', 'M2', 'D1', 'D2', 'N2', 'N3'];

  function createQuestion(type, ragaIds) {
    const pool = getRagaPool(ragaIds);
    const raga = pick(pool);

    // Check if an admin-approved custom question matches this type & pool
    const customList = (SL.state.get().admin?.customQuestions || []).filter(
      (q) => q.approved && q.type === type && SL.assertApprovedRaga(q.ragaId)
    );
    if (customList.length && Math.random() < 0.25) {
      const cq = pick(customList);
      return {
        id: cq.id,
        type: 'raga-detective',
        ragaId: cq.ragaId,
        prompt: cq.prompt,
        clues: [`Approved Admin Question (${SL.RAGA_BY_ID[cq.ragaId].name} set)`],
        options: cq.options,
        answer: cq.answer,
        explanation: cq.explanation,
        audioSeq: SL.RAGA_BY_ID[cq.ragaId].arohanam
      };
    }

    switch (type) {
      case 'missing-swara': {
        const useAsc = Math.random() < 0.65;
        const seq = [...(useAsc ? raga.arohanam : raga.avarohanam)];
        const idx = 1 + Math.floor(Math.random() * Math.max(1, seq.length - 2));
        const answer = seq[idx];
        const distractors = shuffle(ALL_SWARA_VARIANTS.filter((s) => s !== answer)).slice(0, 3);
        const options = shuffle([answer, ...distractors]).map((code) => ({
          value: code,
          label: `${SL.SWARA_META[code].label} (${SL.SWARA_META[code].display})`
        }));
        return {
          type: 'missing-swara',
          ragaId: raga.id,
          prompt: `Find the missing swara in ${raga.name}'s ${useAsc ? 'Arohanam' : 'Avarohanam'}:`,
          sequence: seq,
          missingIndex: idx,
          answer,
          options,
          audioSeq: seq,
          hint: `${raga.signatureHint}`,
          explanation: `${SL.SWARA_META[answer].label} (${SL.SWARA_META[answer].full}) completes ${raga.name}: ${SL.formatSwaras(seq)}.`
        };
      }

      case 'incorrect-swara': {
        const useAsc = Math.random() < 0.65;
        const correctSeq = [...(useAsc ? raga.arohanam : raga.avarohanam)];
        const wrongIdx = 1 + Math.floor(Math.random() * Math.max(1, correctSeq.length - 2));
        const orig = correctSeq[wrongIdx];
        const outsidePool = ALL_SWARA_VARIANTS.filter((s) => !correctSeq.includes(s));
        const intruder = outsidePool.length ? pick(outsidePool) : (orig === 'M1' ? 'M2' : 'M1');
        const brokenSeq = [...correctSeq];
        brokenSeq[wrongIdx] = intruder;
        return {
          type: 'incorrect-swara',
          ragaId: raga.id,
          prompt: `Spot the ONE incorrect swara in ${raga.name}'s ${useAsc ? 'Arohanam' : 'Avarohanam'}:`,
          brokenSeq,
          correctSeq,
          wrongIndex: wrongIdx,
          intruder,
          orig,
          audioSeq: brokenSeq,
          hint: `${raga.name} belongs to: ${raga.parentMelakarta}. Watch carefully for a foreign note!`,
          explanation: `${SL.SWARA_META[intruder].label} does not belong there—it should be ${SL.SWARA_META[orig].label} (${SL.SWARA_META[orig].full}).`
        };
      }

      case 'swara-memory':
      case 'echo': {
        const scalePool = SL.getUniqueSwaras(raga).filter((s) => s !== 'S');
        const len = raga.difficulty === 'Easy' ? 3 : 4;
        const target = ['S'];
        for (let i = 0; i < len - 1; i++) {
          target.push(pick(scalePool));
        }
        const palette = [...new Set([...target, ...shuffle(raga.arohanam).slice(0, 3)])];
        const sortedPalette = ['S', 'R1', 'R2', 'G2', 'G3', 'M1', 'M2', 'P', 'D1', 'D2', 'N2', 'N3', 'S2']
          .filter((code) => palette.includes(code));
        return {
          type: type,
          ragaId: raga.id,
          prompt: type === 'echo'
            ? `Echo Chamber: Listen carefully and echo back the ${target.length}-swara motif!`
            : `Swara Memory: Memorize and replay this ${target.length}-swara phrase in ${raga.name}!`,
          targetSeq: target,
          palette: sortedPalette,
          audioSeq: target,
          hint: `It starts on Sa (S) and contains ${target.length} swaras from ${raga.name}.`,
          explanation: `The phrase was: ${SL.formatSwaras(target)}. Replaying phrases builds a strong Carnatic ear!`
        };
      }

      case 'identify-raga': {
        const distractors = pickDistractorRagas(raga, pool, 3);
        const options = shuffle([raga, ...distractors]).map((r) => ({
          value: r.id,
          label: r.name,
          sub: `${r.type} • ${r.difficulty}`
        }));
        return {
          type: 'identify-raga',
          ragaId: raga.id,
          prompt: `Listen to this synthesized scale reference. Which approved raga is it?`,
          answer: raga.id,
          options,
          targetRaga: raga,
          audioSeq: [...raga.arohanam, ...raga.avarohanam.slice(1)],
          hint: `${raga.type} • ${raga.structureType}. ${raga.signatureHint}`,
          explanation: `That is ${raga.name} (${raga.type}, ${raga.parentMelakarta}). Aro: ${SL.formatSwaras(raga.arohanam)}.`
        };
      }

      case 'arohanam':
      case 'avarohanam': {
        const isAsc = type === 'arohanam';
        const seq = isAsc ? [...raga.arohanam] : [...raga.avarohanam];
        // Keep unique slots simple if vakra repeats notes: still preserve exact length with indexed tokens
        const tokens = seq.map((code, i) => ({ tokenId: `${code}_${i}`, code }));
        let scrambled = shuffle(tokens);
        if (scrambled.map((t) => t.code).join(',') === seq.join(',') && scrambled.length > 1) {
          [scrambled[0], scrambled[1]] = [scrambled[1], scrambled[0]];
        }
        return {
          type,
          ragaId: raga.id,
          prompt: `Arrange ${raga.name}'s ${isAsc ? 'Arohanam (ascending)' : 'Avarohanam (descending)'} in exact order:`,
          targetSeq: seq,
          tokens: scrambled,
          audioSeq: seq,
          hint: `${isAsc ? 'Start with S and end with Ṡ.' : 'Start with Ṡ and end with S.'} ${raga.signatureHint}`,
          explanation: `${raga.name} ${isAsc ? 'Arohanam' : 'Avarohanam'}: ${SL.formatSwaras(seq)}.`
        };
      }

      case 'raga-detective': {
        const distractors = pickDistractorRagas(raga, pool, 3);
        const comp = raga.compositions[0];
        const clues = [
          `Classification: ${raga.type} (${raga.structureType})`,
          `Parent / Number: ${raga.parentMelakarta}`,
          `Mood: ${raga.mood}`,
          comp ? `Famous Kriti: "${comp.title}" by ${comp.composer}` : `Signature: ${raga.signatureHint}`
        ];
        return {
          type: 'raga-detective',
          ragaId: raga.id,
          prompt: `Raga Detective: Which of the 20 approved ragas matches these clues?`,
          clues,
          answer: raga.id,
          options: shuffle([raga, ...distractors]).map((r) => ({ value: r.id, label: r.name, sub: r.difficulty })),
          audioSeq: raga.arohanam,
          hint: raga.signatureHint,
          explanation: `Correct match: ${raga.name}! Arohanam: ${SL.formatSwaras(raga.arohanam)}.`
        };
      }

      case 'piano': {
        const scale = raga.arohanam.slice(0, Math.min(5, raga.arohanam.length));
        return {
          type: 'piano',
          ragaId: raga.id,
          prompt: `Play these ${scale.length} swaras of ${raga.name} on the Carnatic keyboard:`,
          targetSeq: scale,
          audioSeq: scale,
          hint: `Highlighted teal keys on the keyboard belong to this phrase.`,
          explanation: `Wonderful playing! You performed ${SL.formatSwaras(scale)} from ${raga.name}.`
        };
      }

      case 'rhythm': {
        const item = pick(RHYTHM_PATTERNS);
        return {
          type: 'rhythm',
          ragaId: null,
          prompt: `Listen to "${item.name}" and tap back the exact beat sequence!`,
          rhythmName: item.name,
          pattern: item.pattern,
          hint: `Use the drum pads below (or press keys 1–5) to reproduce TA, DHI, TOM, NAM, or REST.`,
          explanation: `The pattern was: ${item.pattern.join(' • ')} (${item.beats} beats).`
        };
      }

      case 'match-pairs': {
        const chosen = shuffle(pool).slice(0, Math.min(4, Math.max(3, pool.length)));
        const finalSet = chosen.length >= 3 ? chosen : shuffle(SL.APPROVED_RAGAS).slice(0, 4);
        const mode = pick(['arohanam', 'type-diff', 'composition']);
        const pairs = finalSet.map((r) => {
          let right = '';
          if (mode === 'arohanam') right = SL.formatSwaras(r.arohanam);
          else if (mode === 'composition' && r.compositions[0]) right = `"${r.compositions[0].title}"`;
          else right = `${r.type} • ${r.difficulty} (Rank #${r.rank})`;
          return { leftId: r.id, left: r.name, rightId: r.id, right };
        });
        return {
          type: 'match-pairs',
          ragaId: finalSet[0].id,
          prompt: mode === 'arohanam'
            ? 'Match each approved raga to its verified Arohanam:'
            : (mode === 'composition'
              ? 'Match each raga to its verified classical composition:'
              : 'Match each raga to its official classification & rank:'),
          pairs,
          hint: 'Tap one raga on the left, then tap its matching clue on the right.',
          explanation: 'Matching scales, classifications, and kritis strengthens long-term recall!'
        };
      }

      case 'treasure-hunt': {
        const chests = shuffle(pool).slice(0, 3);
        const finalChests = chests.length === 3 ? chests : shuffle(SL.APPROVED_RAGAS).slice(0, 3);
        const target = pick(finalChests);
        return {
          type: 'treasure-hunt',
          ragaId: target.id,
          prompt: `Musical Treasure Hunt: Open the chest holding "${target.name}" using the clue!`,
          clue: `Find the ${target.type} raga with ${target.structureType} (${SL.formatSwaras(target.arohanam)})`,
          chests: finalChests.map((r) => ({ id: r.id, label: r.name, mood: r.mood, scale: SL.formatSwaras(r.arohanam) })),
          answer: target.id,
          audioSeq: target.arohanam,
          hint: `Listen to the scale button and compare the notes inside each chest clue.`,
          explanation: `Treasure unlocked! ${target.name} has Arohanam ${SL.formatSwaras(target.arohanam)}.`
        };
      }

      case 'raga-compare': {
        const otherPool = SL.APPROVED_RAGAS.filter((r) => r.id !== raga.id);
        const ragaB = pick(pool.filter((r) => r.id !== raga.id).length ? pool.filter((r) => r.id !== raga.id) : otherPool);
        const setA = new Set(SL.getUniqueSwaras(raga));
        const setB = new Set(SL.getUniqueSwaras(ragaB));
        const diffA = [...setA].filter((s) => !setB.has(s));
        const diffB = [...setB].filter((s) => !setA.has(s));
        const hasDiff = diffA.length > 0 || diffB.length > 0;
        const answer = hasDiff ? (diffA.length ? diffA[0] : diffB[0]) : 'SAME';
        const qOptions = hasDiff
          ? shuffle([answer, ...shuffle(ALL_SWARA_VARIANTS.filter((s) => s !== answer)).slice(0, 3)]).map((code) => ({
              value: code,
              label: `${SL.SWARA_META[code].label} (${SL.SWARA_META[code].display})`
            }))
          : [
              { value: 'SAME', label: 'They share the exact same swara set (direction/order differs!)' },
              { value: 'M2', label: 'M₂ (Prati Madhyamam)' },
              { value: 'G2', label: 'G₂ (Sadharana Gandharam)' },
              { value: 'N3', label: 'N₃ (Kakali Nishadam)' }
            ];
        return {
          type: 'raga-compare',
          ragaId: raga.id,
          ragaA: raga,
          ragaB,
          prompt: hasDiff
            ? `Compare ${raga.name} and ${ragaB.name}. Which swara appears in ${diffA.length ? raga.name : ragaB.name} but NOT in ${diffA.length ? ragaB.name : raga.name}?`
            : `Compare ${raga.name} and ${ragaB.name}. What makes their swara sets unique?`,
          answer,
          options: qOptions,
          audioSeq: raga.arohanam,
          hint: `${raga.name}: ${SL.formatSwaras(raga.arohanam)} | ${ragaB.name}: ${SL.formatSwaras(ragaB.arohanam)}`,
          explanation: `${raga.name} uses [${SL.formatSwaras([...setA])}] and ${ragaB.name} uses [${SL.formatSwaras([...setB])}].`
        };
      }

      case 'door-puzzle': {
        const distractors = pickDistractorRagas(raga, pool, 3);
        const lockAro = Math.random() < 0.5;
        return {
          type: 'door-puzzle',
          ragaId: raga.id,
          prompt: `Unlock the Enchanted Door! Speak the raga matching this inscribed ${lockAro ? 'Arohanam' : 'Avarohanam'}:`,
          inscription: SL.formatSwaras(lockAro ? raga.arohanam : raga.avarohanam),
          answer: raga.id,
          options: shuffle([raga, ...distractors]).map((r) => ({ value: r.id, label: r.name, sub: r.type })),
          audioSeq: lockAro ? raga.arohanam : raga.avarohanam,
          hint: `${raga.type} • ${raga.parentMelakarta}`,
          explanation: `The door swings open! That inscription belongs to ${raga.name}.`
        };
      }

      default:
        return createQuestion('missing-swara', ragaIds);
    }
  }

  function buildLevelQuestions(level) {
    const world = SL.WORLD_BY_ID[level.worldId];
    return level.gameTypes.map((gt) => createQuestion(gt, world.focusRagas));
  }

  function buildMiniGameSession(gameType, count = 5) {
    if (gameType === 'guardian') {
      const types = ['missing-swara', 'arohanam', 'identify-raga', 'raga-detective', 'raga-compare'];
      return types.map((t) => createQuestion(t, null));
    }
    const list = [];
    for (let i = 0; i < count; i++) {
      list.push(createQuestion(gameType, null));
    }
    return list;
  }

  SL.questions = {
    createQuestion,
    buildLevelQuestions,
    buildMiniGameSession,
    RHYTHM_PATTERNS
  };
})(window.SwaraLokam);
