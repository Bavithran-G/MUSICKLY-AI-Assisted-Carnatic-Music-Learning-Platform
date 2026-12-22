/* ============================================================
   Achievements, Gem Shop Cosmetics, Mini-Game Registry &
   Daily Challenge Templates
   ============================================================ */

window.SwaraLokam = window.SwaraLokam || {};

(function (SL) {
  const ACHIEVEMENTS = Object.freeze([
    { id: 'first-swara',        title: 'First Swara',        icon: '♪',  desc: 'Answer your very first musical challenge correctly.' },
    { id: 'rhythm-beginner',    title: 'Rhythm Beginner',    icon: '🥁', desc: 'Complete a Rhythm Challenge activity.' },
    { id: 'raga-explorer',      title: 'Raga Explorer',      icon: '🧭', desc: 'Learn or practice 5 approved ragas.' },
    { id: 'listening-champion', title: 'Listening Champion', icon: '🎧', desc: 'Get 10 listening/memory answers correct.' },
    { id: 'perfect-score',      title: 'Perfect Score',      icon: '🌟', desc: 'Complete any level with 3 stars (100% accuracy).' },
    { id: 'seven-day-streak',   title: 'Seven-Day Streak',   icon: '🔥', desc: 'Reach a 7-day learning streak.' },
    { id: 'raga-master',        title: 'Raga Master',        icon: '🎓', desc: 'Mark or practice all 20 approved ragas.' },
    { id: 'swara-lokam-master', title: 'Swara Lokam Master', icon: '👑', desc: 'Defeat the Silent Shadow and collect all 7 keys.' }
  ]);

  const SHOP_ITEMS = Object.freeze([
    { id: 'avatar-peacock',  kind: 'avatar', name: 'Royal Peacock',  emoji: '🦚', cost: 0,  desc: 'Default Musical Explorer emblem.' },
    { id: 'avatar-veena',    kind: 'avatar', name: 'Veena Virtuoso', emoji: '🎻', cost: 25, desc: 'Classical strings explorer badge.' },
    { id: 'avatar-lotus',    kind: 'avatar', name: 'Lotus Bard',     emoji: '🪷', cost: 35, desc: 'Serene temple garden companion.' },
    { id: 'avatar-swan',     kind: 'avatar', name: 'Hamsa Swan',     emoji: '🦢', cost: 50, desc: 'Inspired by Hamsadhwani.' },
    { id: 'avatar-crown',    kind: 'avatar', name: 'Palace Maestro', emoji: '👑', cost: 80, desc: 'Royal Swara Lokam crest.' },
    { id: 'theme-royal-ivory',     kind: 'theme', name: 'Royal Ivory',     value: 'royal-ivory',     swatch: 'linear-gradient(135deg,#fdfaf3,#ebe5f7,#dff2f2)', cost: 0,  desc: 'Warm ivory, lavender & teal.' },
    { id: 'theme-twilight-palace', kind: 'theme', name: 'Twilight Palace', value: 'twilight-palace', swatch: 'linear-gradient(135deg,#f3eef9,#d9ecf2)',         cost: 40, desc: 'Evening royal lavender glow.' },
    { id: 'theme-lotus-dawn',      kind: 'theme', name: 'Lotus Dawn',      value: 'lotus-dawn',      swatch: 'linear-gradient(135deg,#fdf7f2,#f7e6ea,#e5f3ee)', cost: 45, desc: 'Soft sunrise rose & sage.' },
    { id: 'theme-monsoon-teal',    kind: 'theme', name: 'Monsoon Teal',    value: 'monsoon-teal',    swatch: 'linear-gradient(135deg,#f4fbfb,#dcedf1,#e8e4f5)', cost: 50, desc: 'Cool coastal melody mist.' }
  ]);

  const MINI_GAMES_CATALOG = Object.freeze([
    { id: 'missing-swara',   num: 1,  title: 'Find the Missing Swara',  icon: '🧩', desc: 'Complete a musical sequence with the correct missing note.' },
    { id: 'incorrect-swara', num: 2,  title: 'Find the Incorrect Swara',icon: '🔍', desc: 'Spot the single intentionally misplaced note in a raga phrase.' },
    { id: 'swara-memory',    num: 3,  title: 'Swara Memory',            icon: '🧠', desc: 'Listen to a short phrase and replay it from memory.' },
    { id: 'identify-raga',   num: 4,  title: 'Identify the Raga',       icon: '🎧', desc: 'Listen to the scale reference and recognize the approved raga.' },
    { id: 'arohanam',        num: 5,  title: 'Arohanam Challenge',      icon: '📈', desc: 'Arrange the swaras in the correct ascending order.' },
    { id: 'avarohanam',      num: 6,  title: 'Avarohanam Challenge',    icon: '📉', desc: 'Arrange the swaras in the correct descending order.' },
    { id: 'raga-detective',  num: 7,  title: 'Raga Detective',          icon: '🕵️', desc: 'Solve clues about type, parent, mood, and kritis.' },
    { id: 'piano',           num: 8,  title: 'Musical Piano Challenge', icon: '🎹', desc: 'Play the requested swaras on the interactive Carnatic keyboard.' },
    { id: 'rhythm',          num: 9,  title: 'Rhythm Challenge',        icon: '🥁', desc: 'Feel and reproduce tala beat patterns with interactive drum pads.' },
    { id: 'match-pairs',     num: 10, title: 'Match the Pairs',         icon: '🔗', desc: 'Pair approved ragas with their classification, difficulty, or scale.' },
    { id: 'treasure-hunt',   num: 11, title: 'Musical Treasure Hunt',   icon: '💎', desc: 'Open hidden musical chests using swara clues to unlock gems.' },
    { id: 'raga-compare',    num: 12, title: 'Raga Comparison Puzzle',  icon: '⚖️', desc: 'Compare two approved ragas and identify their exact difference.' },
    { id: 'door-puzzle',     num: 13, title: 'Musical Door Puzzle',     icon: '🚪', desc: 'Unlock enchanted palace doors with musical riddles.' },
    { id: 'echo',            num: 14, title: 'Echo Challenge',          icon: '📢', desc: 'Listen closely and mirror the echo chamber melody.' },
    { id: 'guardian',        num: 15, title: 'Guardian Arena',          icon: '🛡️', desc: 'A 5-challenge mixed gauntlet inspired by World Guardians.' }
  ]);

  const DAILY_MISSIONS = Object.freeze([
    { id: 'daily-swaras',   title: 'Identify Five Swaras',          type: 'missing-swara',   count: 5, xp: 50, gems: 15, icon: '🎶' },
    { id: 'daily-ragas',    title: 'Answer Three Raga Questions',   type: 'raga-detective',  count: 3, xp: 50, gems: 15, icon: '👑' },
    { id: 'daily-listen',   title: 'Complete One Listening Quest',  type: 'identify-raga',   count: 1, xp: 50, gems: 12, icon: '🎧' },
    { id: 'daily-match',    title: 'Match Ragas with Their Types',  type: 'match-pairs',     count: 1, xp: 50, gems: 15, icon: '🔗' },
    { id: 'daily-memory',   title: 'Complete One Echo Memory Game', type: 'echo',            count: 1, xp: 50, gems: 12, icon: '🧠' }
  ]);

  const XP_RULES = Object.freeze({
    CORRECT_ANSWER: 10,
    ROOM_COMPLETE: 20,
    LEVEL_COMPLETE: 50,
    WORLD_COMPLETE: 250,
    PERFECT_BONUS: 100,
    DAILY_CHALLENGE: 50
  });

  SL.ACHIEVEMENTS = ACHIEVEMENTS;
  SL.SHOP_ITEMS = SHOP_ITEMS;
  SL.MINI_GAMES_CATALOG = MINI_GAMES_CATALOG;
  SL.DAILY_MISSIONS = DAILY_MISSIONS;
  SL.XP_RULES = XP_RULES;
})(window.SwaraLokam);
