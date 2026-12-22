/* ============================================================
   Gamification, Server-Style Reward Validation, Adaptive
   Learning & Spaced Repetition Engine
   ============================================================ */

window.SwaraLokam = window.SwaraLokam || {};

(function (SL) {
  function unlockAchievement(id) {
    const s = SL.state.get();
    if (s.achievements.includes(id)) return null;
    const def = SL.ACHIEVEMENTS.find((a) => a.id === id);
    if (!def) return null;
    s.achievements.push(id);
    s.gems += 15;
    if (SL.ui && SL.ui.toast) {
      SL.ui.toast(`${def.icon} Achievement Unlocked: ${def.title}! (+15 💎)`, 'success');
    }
    return def;
  }

  function checkAutoAchievements() {
    const s = SL.state.get();
    if (s.streak >= 7) unlockAchievement('seven-day-streak');
    if (s.rhythmCompletedCount >= 1) unlockAchievement('rhythm-beginner');
    if (s.listeningStats.correct >= 10) unlockAchievement('listening-champion');
    const touchedRagas = new Set([...s.learnedRagas, ...Object.keys(s.ragaStats)]);
    if (touchedRagas.size >= 5) unlockAchievement('raga-explorer');
    if (touchedRagas.size >= 20) unlockAchievement('raga-master');
    if (s.collectedKeys.length >= 7) unlockAchievement('swara-lokam-master');
  }

  /**
   * Record a single answer outcome & update adaptive/spaced-repetition metrics
   */
  function recordAnswer({ ragaId, gameType, isCorrect, awardXp = true }) {
    const s = SL.state.get();
    let xpEarned = 0;

    if (isCorrect && awardXp) {
      xpEarned = SL.XP_RULES.CORRECT_ANSWER;
      s.xp += xpEarned;
      unlockAchievement('first-swara');
    }

    if (gameType === 'rhythm' && isCorrect) {
      s.rhythmCompletedCount = (s.rhythmCompletedCount || 0) + 1;
    }

    if (['echo', 'swara-memory', 'identify-raga'].includes(gameType)) {
      if (isCorrect) s.listeningStats.correct++;
      else s.listeningStats.wrong++;
    } else if (['missing-swara', 'incorrect-swara', 'piano', 'arohanam', 'avarohanam'].includes(gameType)) {
      if (isCorrect) s.swaraStats.correct++;
      else s.swaraStats.wrong++;
    }

    if (ragaId && SL.assertApprovedRaga(ragaId)) {
      if (!s.ragaStats[ragaId]) s.ragaStats[ragaId] = { correct: 0, wrong: 0, lastReviewed: 0 };
      if (isCorrect) s.ragaStats[ragaId].correct++;
      else s.ragaStats[ragaId].wrong++;
      s.ragaStats[ragaId].lastReviewed = Date.now();
    }

    checkAutoAchievements();
    SL.state.persist();
    return { xpEarned };
  }

  /**
   * Validate and award level completion rewards — prevents duplicate XP/gem grants on replay
   */
  function completeLevel(levelId, correctCount, totalCount) {
    const level = SL.LEVEL_BY_ID[levelId];
    if (!level) return { error: 'Invalid level' };
    const world = SL.WORLD_BY_ID[level.worldId];
    const s = SL.state.get();

    const isGuardian = level.type === 'guardian' || level.type === 'final-boss';
    const minPass = level.type === 'final-boss' ? 6 : (isGuardian ? 4 : Math.max(1, Math.ceil(totalCount * 0.5)));
    const passed = correctCount >= minPass;
    const ratio = totalCount > 0 ? correctCount / totalCount : 0;

    let stars = 0;
    if (passed) {
      stars = ratio === 1 ? 3 : (ratio >= 0.75 ? 2 : 1);
    }

    const prev = s.completedLevels[levelId];
    let xpEarned = 0;
    let gemsEarned = 0;
    let newKey = null;
    let unlockedNextWorld = null;
    let isReplay = !!prev;

    if (passed) {
      // First-time level reward
      if (!prev) {
        xpEarned += SL.XP_RULES.LEVEL_COMPLETE;
        gemsEarned += isGuardian ? 35 : 15;
        s.completedLevels[levelId] = {
          stars,
          bestCorrect: correctCount,
          total: totalCount,
          completedAt: Date.now(),
          perfectClaimed: false
        };
      } else {
        // Update best score/stars without duplicating base XP
        prev.stars = Math.max(prev.stars, stars);
        prev.bestCorrect = Math.max(prev.bestCorrect, correctCount);
      }

      // First-time perfect bonus
      if (stars === 3 && !s.completedLevels[levelId].perfectClaimed) {
        xpEarned += SL.XP_RULES.PERFECT_BONUS;
        gemsEarned += 15;
        s.completedLevels[levelId].perfectClaimed = true;
        unlockAchievement('perfect-score');
      }

      // Guardian rewards: Key + Next World Unlock + World Completion bonus
      if (isGuardian) {
        if (!s.collectedKeys.includes(world.keyId)) {
          s.collectedKeys.push(world.keyId);
          newKey = { id: world.keyId, name: world.keyName, icon: world.keyIcon };
        }
        if (!s.completedWorlds[world.id]) {
          s.completedWorlds[world.id] = true;
          xpEarned += SL.XP_RULES.WORLD_COMPLETE;
          gemsEarned += 40;
        }
        const nextWorldId = world.id + 1;
        if (SL.WORLD_BY_ID[nextWorldId] && !s.unlockedWorlds.includes(nextWorldId)) {
          s.unlockedWorlds.push(nextWorldId);
          unlockedNextWorld = SL.WORLD_BY_ID[nextWorldId];
        }
      }

      s.xp += xpEarned;
      s.gems += gemsEarned;
      s.currentWorldId = unlockedNextWorld ? unlockedNextWorld.id : world.id;
      const next = SL.state.getNextPlayableLevel();
      s.currentLevelId = next.level.id;
    }

    checkAutoAchievements();
    SL.state.persist();

    return {
      passed,
      isGuardian,
      minPass,
      stars,
      correctCount,
      totalCount,
      xpEarned,
      gemsEarned,
      isReplay,
      newKey,
      unlockedNextWorld
    };
  }

  function completeDailyMission(missionId) {
    const mission = SL.DAILY_MISSIONS.find((m) => m.id === missionId);
    if (!mission) return { already: true };
    const s = SL.state.get();
    const today = SL.state.todayStr();
    if (!s.dailyCompleted[today]) s.dailyCompleted[today] = [];
    if (s.dailyCompleted[today].includes(missionId)) return { already: true };

    s.dailyCompleted[today].push(missionId);
    s.xp += mission.xp;
    s.gems += mission.gems;
    checkAutoAchievements();
    SL.state.persist();
    return { already: false, xp: mission.xp, gems: mission.gems };
  }

  function markRagaLearned(ragaId) {
    if (!SL.assertApprovedRaga(ragaId)) return;
    const s = SL.state.get();
    if (!s.learnedRagas.includes(ragaId)) {
      s.learnedRagas.push(ragaId);
      s.xp += 15;
      s.gems += 5;
      checkAutoAchievements();
      SL.state.persist();
    }
  }

  function toggleFavoriteRaga(ragaId) {
    if (!SL.assertApprovedRaga(ragaId)) return false;
    const s = SL.state.get();
    const idx = s.favoriteRagas.indexOf(ragaId);
    let fav = false;
    if (idx === -1) {
      s.favoriteRagas.push(ragaId);
      fav = true;
    } else {
      s.favoriteRagas.splice(idx, 1);
    }
    SL.state.persist();
    return fav;
  }

  function buyOrEquipShopItem(itemId) {
    const item = SL.SHOP_ITEMS.find((i) => i.id === itemId);
    if (!item) return { ok: false, msg: 'Item not found.' };
    const s = SL.state.get();
    if (!s.ownedItems.includes(itemId)) {
      if (s.gems < item.cost) {
        return { ok: false, msg: `Need ${item.cost - s.gems} more Musical Gems.` };
      }
      s.gems -= item.cost;
      s.ownedItems.push(itemId);
    }
    if (item.kind === 'avatar') s.equippedAvatar = item.id;
    if (item.kind === 'theme') s.equippedTheme = item.value;
    SL.state.hydrateAudioAndTheme();
    SL.state.persist();
    return { ok: true, item };
  }

  /**
   * Adaptive / Spaced-repetition helper:
   * Returns ragas needing revision (lowest accuracy or weakest exposure)
   */
  function getRecommendedRevisions(limit = 4) {
    const s = SL.state.get();
    const scored = SL.APPROVED_RAGAS.map((r) => {
      const st = s.ragaStats[r.id];
      if (!st) return { raga: r, score: 0.55, reason: 'Ready to explore', acc: null };
      const tot = st.correct + st.wrong;
      const acc = tot > 0 ? st.correct / tot : 0.5;
      const ageDays = (Date.now() - (st.lastReviewed || 0)) / 86400000;
      const score = acc - Math.min(0.25, ageDays * 0.04);
      const reason = acc < 0.7 ? 'Needs extra listening' : (ageDays > 2 ? 'Due for revision' : 'Keep sharp');
      return { raga: r, score, reason, acc: Math.round(acc * 100) };
    });
    return scored.sort((a, b) => a.score - b.score).slice(0, limit);
  }

  SL.gamification = {
    recordAnswer,
    completeLevel,
    completeDailyMission,
    markRagaLearned,
    toggleFavoriteRaga,
    buyOrEquipShopItem,
    checkAutoAchievements,
    unlockAchievement,
    getRecommendedRevisions
  };
})(window.SwaraLokam);
