/* ============================================================
   Player State & Swappable Storage Adapter
   Default: localStorage (key: musickly_swara_lokam_v1)
   Designed so MUSICKLY's backend REST API can replace StorageAdapter
   without changing game components.
   ============================================================ */

window.SwaraLokam = window.SwaraLokam || {};

(function (SL) {
  const STORAGE_KEY = 'musickly_swara_lokam_v1';

  function todayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function createDefaultState() {
    return {
      version: 1,
      user: {
        id: 'musickly-explorer-01',
        displayName: 'Musical Explorer',
        authSource: 'MUSICKLY Unified Profile'
      },
      xp: 0,
      gems: 20, // Small starter gem pouch
      streak: 1,
      lastActiveDate: todayStr(),
      unlockedWorlds: [1],
      completedLevels: {}, // { [levelId]: { stars, bestCorrect, total, completedAt, perfectClaimed } }
      completedWorlds: {}, // { [worldId]: true }
      collectedKeys: [],   // ['swara-key', ...]
      storySeenWorlds: {}, // { [worldId]: true }
      learnedRagas: [],
      favoriteRagas: ['shankarabharanam', 'mohanam'],
      ragaStats: {},       // { [ragaId]: { correct, wrong, lastReviewed } }
      swaraStats: { correct: 0, wrong: 0 },
      listeningStats: { correct: 0, wrong: 0 },
      rhythmCompletedCount: 0,
      achievements: [],
      dailyCompleted: {},  // { [YYYY-MM-DD]: ['daily-swaras', ...] }
      ownedItems: ['avatar-peacock', 'theme-royal-ivory'],
      equippedAvatar: 'avatar-peacock',
      equippedTheme: 'royal-ivory',
      currentWorldId: 1,
      currentLevelId: 1,
      preferences: {
        shruti: 'C',
        volume: 0.72,
        muted: false,
        sfx: true,
        slowMode: false,
        gamakaHint: true,
        reducedMotion: false,
        language: 'en'
      },
      admin: {
        customQuestions: [], // { id, ragaId, type, prompt, options, answer, explanation, difficulty, approved }
        customAudioUrls: {}  // { [ragaId]: url }
      },
      updatedAt: Date.now()
    };
  }

  const StorageAdapter = {
    load() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return createDefaultState();
        const parsed = JSON.parse(raw);
        const def = createDefaultState();
        return {
          ...def,
          ...parsed,
          user: { ...def.user, ...(parsed.user || {}) },
          preferences: { ...def.preferences, ...(parsed.preferences || {}) },
          swaraStats: { ...def.swaraStats, ...(parsed.swaraStats || {}) },
          listeningStats: { ...def.listeningStats, ...(parsed.listeningStats || {}) },
          admin: {
            customQuestions: Array.isArray(parsed?.admin?.customQuestions) ? parsed.admin.customQuestions : [],
            customAudioUrls: { ...(parsed?.admin?.customAudioUrls || {}) }
          }
        };
      } catch (e) {
        return createDefaultState();
      }
    },
    save(stateObj) {
      try {
        stateObj.updatedAt = Date.now();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(stateObj));
      } catch (e) {
        // Ignore quota errors gracefully
      }
    },
    clear() {
      try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
    }
  };

  let state = StorageAdapter.load();

  function updateStreak() {
    const today = todayStr();
    if (state.lastActiveDate === today) return;
    const prev = new Date(state.lastActiveDate + 'T00:00:00');
    const curr = new Date(today + 'T00:00:00');
    const diffDays = Math.round((curr - prev) / 86400000);
    if (diffDays === 1) {
      state.streak = (state.streak || 0) + 1;
    } else if (diffDays > 1) {
      state.streak = 1;
    }
    state.lastActiveDate = today;
    persist();
  }

  function hydrateAudioAndTheme() {
    if (SL.audio) {
      SL.audio.configure({
        shruti: state.preferences.shruti,
        volume: state.preferences.volume,
        muted: state.preferences.muted,
        sfx: state.preferences.sfx,
        slowMode: state.preferences.slowMode,
        gamakaHint: state.preferences.gamakaHint
      });
    }
    // Sync custom audio URLs from Admin into registry
    if (SL.AUDIO_REGISTRY && state.admin && state.admin.customAudioUrls) {
      Object.entries(state.admin.customAudioUrls).forEach(([ragaId, url]) => {
        if (SL.assertApprovedRaga(ragaId) && url) {
          SL.AUDIO_REGISTRY[ragaId] = url;
        }
      });
    }
    document.body.dataset.theme = state.equippedTheme || 'royal-ivory';
    document.body.classList.toggle('reduced-motion', !!state.preferences.reducedMotion);
  }

  const listeners = new Set();
  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }
  function notify() {
    listeners.forEach((fn) => { try { fn(state); } catch (e) {} });
  }

  function persist() {
    StorageAdapter.save(state);
    notify();
  }

  function resetAll() {
    StorageAdapter.clear();
    state = createDefaultState();
    hydrateAudioAndTheme();
    persist();
  }

  function getState() {
    return state;
  }

  function getPlayerLevel() {
    return Math.max(1, Math.floor((state.xp || 0) / 250) + 1);
  }

  function getLevelXpProgress() {
    const xp = state.xp || 0;
    const inLevel = xp % 250;
    return { inLevel, target: 250, pct: Math.round((inLevel / 250) * 100) };
  }

  function getWorldCompletionPct(worldId) {
    const world = SL.WORLD_BY_ID[worldId];
    if (!world) return 0;
    const done = world.levels.filter((l) => !!state.completedLevels[l.id]).length;
    return Math.round((done / world.levels.length) * 100);
  }

  function isWorldUnlocked(worldId) {
    return state.unlockedWorlds.includes(worldId);
  }

  function isLevelUnlocked(levelId) {
    const level = SL.LEVEL_BY_ID[levelId];
    if (!level) return false;
    if (!isWorldUnlocked(level.worldId)) return false;
    const world = SL.WORLD_BY_ID[level.worldId];
    const idx = world.levels.findIndex((l) => l.id === levelId);
    if (idx === 0) return true;
    const prevLevel = world.levels[idx - 1];
    return !!state.completedLevels[prevLevel.id];
  }

  function getNextPlayableLevel() {
    for (const w of SL.WORLDS) {
      if (!isWorldUnlocked(w.id)) continue;
      for (const l of w.levels) {
        if (!state.completedLevels[l.id]) return { world: w, level: l };
      }
    }
    const lastW = SL.WORLDS[SL.WORLDS.length - 1];
    return { world: lastW, level: lastW.levels[lastW.levels.length - 1] };
  }

  function getOverallAccuracy() {
    let correct = state.swaraStats.correct + state.listeningStats.correct;
    let wrong = state.swaraStats.wrong + state.listeningStats.wrong;
    Object.values(state.ragaStats).forEach((s) => {
      correct += s.correct || 0;
      wrong += s.wrong || 0;
    });
    const total = correct + wrong;
    return { correct, wrong, total, pct: total > 0 ? Math.round((correct / total) * 100) : 0 };
  }

  updateStreak();

  SL.state = {
    todayStr,
    StorageAdapter,
    get: getState,
    persist,
    subscribe,
    notify,
    resetAll,
    hydrateAudioAndTheme,
    getPlayerLevel,
    getLevelXpProgress,
    getWorldCompletionPct,
    isWorldUnlocked,
    isLevelUnlocked,
    getNextPlayableLevel,
    getOverallAccuracy
  };
})(window.SwaraLokam);
