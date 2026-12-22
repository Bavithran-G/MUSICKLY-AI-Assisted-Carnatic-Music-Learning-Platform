/* ============================================================
   MUSICKLY – SWARA LOKAM
   All 7 Magical Worlds & 35 Interconnected Levels
   ============================================================ */

window.SwaraLokam = window.SwaraLokam || {};

(function (SL) {
  const WORLDS = Object.freeze([
    {
      id: 1,
      slug: 'swara-village',
      name: 'Swara Village',
      subtitle: 'Fundamentals of Sapta Swaras',
      themeColor: 'linear-gradient(135deg, #2b8c8e 0%, #5aa7d4 100%)',
      accent: '#2b8c8e',
      icon: '🏡',
      keyId: 'swara-key',
      keyName: 'Swara Key',
      keyIcon: '🗝️',
      guideName: 'Kuyil the Guide',
      guideEmoji: '🦜',
      introDialogue: 'Welcome to Swara Village, Explorer! The Silent Shadow scattered the seven Sapta Swaras across our rivers and trees. Listen closely and help awaken our village melody!',
      completionDialogue: 'The river sings again! You earned the gleaming Swara Key — the path to Rhythm Forest now glows open!',
      mapPos: { x: 115, y: 315 },
      focusRagas: ['shankarabharanam', 'kalyani', 'mohanam', 'hamsadhwani', 'mayamalavagowla', 'hindolam', 'madhyamavati', 'suddha-saveri'],
      levels: [
        { id: 1,  worldId: 1, name: 'The Lost Sa',          type: 'learn-play', gameTypes: ['piano', 'missing-swara', 'echo'],                   desc: 'Discover Sa, Ri, Ga, Ma, Pa, Da, Ni on the village veena keys.' },
        { id: 2,  worldId: 1, name: 'Swara Garden',         type: 'puzzle',     gameTypes: ['arohanam', 'avarohanam', 'missing-swara'],            desc: 'Arrange floating swaras ascending and descending through the garden.' },
        { id: 3,  worldId: 1, name: 'Missing Note Bridge',  type: 'puzzle',     gameTypes: ['missing-swara', 'incorrect-swara', 'swara-memory'],   desc: 'Restore the fallen notes and spot the misplaced swara on the bridge.' },
        { id: 4,  worldId: 1, name: 'Easy Raga Trail',      type: 'explore',    gameTypes: ['identify-raga', 'match-pairs', 'treasure-hunt'],      desc: 'Meet the 8 foundational easy ragas along the lantern trail.' },
        { id: 5,  worldId: 1, name: 'Swara Guardian',       type: 'guardian',   gameTypes: ['missing-swara', 'arohanam', 'piano', 'incorrect-swara', 'identify-raga'], desc: 'Pass 4 of 5 challenges from the Village Guardian to win the Swara Key!' }
      ]
    },
    {
      id: 2,
      slug: 'rhythm-forest',
      name: 'Rhythm Forest',
      subtitle: 'Tala, Pulse & Beat Patterns',
      themeColor: 'linear-gradient(135deg, #2d7d5e 0%, #5ea879 100%)',
      accent: '#3f9c6f',
      icon: '🌲',
      keyId: 'rhythm-key',
      keyName: 'Rhythm Key',
      keyIcon: '🥁',
      guideName: 'Mrdangam Sage',
      guideEmoji: '🦌',
      introDialogue: 'Listen! Even the waterfalls keep Adi Tala here. Tap along with the drum stones and reawaken the pulse of the enchanted forest!',
      completionDialogue: 'Every waterfall chimes in perfect time! The Rhythm Key is yours — step onward to the Musical Mystery Mansion.',
      mapPos: { x: 255, y: 165 },
      focusRagas: ['mohanam', 'hamsadhwani', 'suddha-saveri', 'madhyamavati'],
      levels: [
        { id: 6,  worldId: 2, name: 'The Beat Path',        type: 'rhythm',     gameTypes: ['rhythm', 'rhythm', 'missing-swara'],                  desc: 'Feel the steady pulse and echo simple 4-beat Adi Tala patterns.' },
        { id: 7,  worldId: 2, name: 'Missing Beat Stones',  type: 'puzzle',     gameTypes: ['rhythm', 'incorrect-swara', 'rhythm'],                desc: 'Fill in the silent drum stones across the glowing stream.' },
        { id: 8,  worldId: 2, name: 'Rhythm Bridge',        type: 'rhythm',     gameTypes: ['rhythm', 'swara-memory', 'rhythm'],                   desc: 'Tap and balance syncopated beats with melodic steps.' },
        { id: 9,  worldId: 2, name: 'Tala Temple',          type: 'explore',    gameTypes: ['treasure-hunt', 'rhythm', 'match-pairs'],             desc: 'Unlock temple chimes using Rupaka & Adi Tala clues.' },
        { id: 10, worldId: 2, name: 'Rhythm Guardian',      type: 'guardian',   gameTypes: ['rhythm', 'rhythm', 'swara-memory', 'rhythm', 'incorrect-swara'], desc: 'Score 4 of 5 with the Forest Guardian to claim the Rhythm Key!' }
      ]
    },
    {
      id: 3,
      slug: 'mystery-mansion',
      name: 'Musical Mystery Mansion',
      subtitle: 'Listening & Melodic Memory',
      themeColor: 'linear-gradient(135deg, #5d4694 0%, #866ec4 100%)',
      accent: '#6d55a6',
      icon: '🕰️',
      keyId: 'melody-key',
      keyName: 'Melody Key',
      keyIcon: '🔑',
      guideName: 'Echo Owl',
      guideEmoji: '🦉',
      introDialogue: 'Shh… hear the ticking clocks and whispering echo chambers? Train your inner ear to solve secret doors inside this grand mansion.',
      completionDialogue: 'The secret clocks chime together! Take the Melody Key and enter the gleaming gates of Raga Kingdom.',
      mapPos: { x: 425, y: 295 },
      focusRagas: ['shankarabharanam', 'kalyani', 'mayamalavagowla', 'hindolam'],
      levels: [
        { id: 11, worldId: 3, name: 'Silent Room',          type: 'listen',     gameTypes: ['echo', 'swara-memory', 'missing-swara'],              desc: 'Wake the quiet hall by echoing short swara motifs.' },
        { id: 12, worldId: 3, name: 'Broken Melody',        type: 'puzzle',     gameTypes: ['incorrect-swara', 'incorrect-swara', 'missing-swara'],desc: 'Spot the single out-of-place note hiding inside a phrase.' },
        { id: 13, worldId: 3, name: 'Echo Chamber',         type: 'memory',     gameTypes: ['swara-memory', 'echo', 'piano'],                      desc: 'Listen closely to longer phrases and mirror them back.' },
        { id: 14, worldId: 3, name: 'Secret Door',          type: 'puzzle',     gameTypes: ['door-puzzle', 'treasure-hunt', 'arohanam'],           desc: 'Solve musical locks to reveal the hidden treasure room.' },
        { id: 15, worldId: 3, name: 'Melody Master',        type: 'guardian',   gameTypes: ['echo', 'incorrect-swara', 'swara-memory', 'door-puzzle', 'piano'], desc: 'Out-listen the Mansion Guardian (4/5) to earn the Melody Key!' }
      ]
    },
    {
      id: 4,
      slug: 'raga-kingdom',
      name: 'Raga Kingdom',
      subtitle: 'All 20 Approved Ragas',
      themeColor: 'linear-gradient(135deg, #b87e22 0%, #dfae4b 100%)',
      accent: '#d49b35',
      icon: '👑',
      keyId: 'raga-key',
      keyName: 'Raga Key',
      keyIcon: '✨',
      guideName: 'Veena Herald',
      guideEmoji: '🦚',
      introDialogue: 'Behold the royal courts of all 20 approved ragas! Distinguish Melakartas from Janyas, climb the Arohanam & Avarohanam towers, and compare twin ragas.',
      completionDialogue: 'All twenty royal banners rise again! Carry the Raga Key onward to Composition Palace.',
      mapPos: { x: 580, y: 150 },
      focusRagas: ['shankarabharanam', 'kalyani', 'mohanam', 'hamsadhwani', 'mayamalavagowla', 'todi', 'bhairavi', 'kambhoji', 'kharaharapriya', 'keeravani', 'hindolam', 'madhyamavati', 'shanmukhapriya', 'charukesi', 'anandabhairavi', 'kapi', 'abheri', 'suddha-saveri', 'saveri', 'begada'],
      levels: [
        { id: 16, worldId: 4, name: 'Raga Entrance',        type: 'explore',    gameTypes: ['match-pairs', 'raga-detective', 'identify-raga'],     desc: 'Classify approved ragas into Melakarta and Janya families.' },
        { id: 17, worldId: 4, name: 'Arohanam Tower',       type: 'puzzle',     gameTypes: ['arohanam', 'arohanam', 'missing-swara'],              desc: 'Rebuild the ascending scales of royal ragas.' },
        { id: 18, worldId: 4, name: 'Avarohanam Tower',     type: 'puzzle',     gameTypes: ['avarohanam', 'avarohanam', 'incorrect-swara'],        desc: 'Descend carefully—especially for bhashanga and audava ragas!' },
        { id: 19, worldId: 4, name: 'Raga Mystery',         type: 'compare',    gameTypes: ['raga-compare', 'raga-detective', 'identify-raga'],    desc: 'Compare twin ragas and crack detective clues.' },
        { id: 20, worldId: 4, name: 'King of Ragas',        type: 'guardian',   gameTypes: ['raga-detective', 'arohanam', 'avarohanam', 'raga-compare', 'identify-raga'], desc: 'Score 4 of 5 before the Royal Court to receive the Raga Key!' }
      ]
    },
    {
      id: 5,
      slug: 'composition-palace',
      name: 'Composition Palace',
      subtitle: 'Kritis, Composers & Phrases',
      themeColor: 'linear-gradient(135deg, #9f4f63 0%, #c96f80 100%)',
      accent: '#c95d6e',
      icon: '📜',
      keyId: 'composition-key',
      keyName: 'Composition Key',
      keyIcon: '📜',
      guideName: 'Vidushi Ananya',
      guideEmoji: '🎻',
      introDialogue: 'Step into the Manuscript Galleries! Match verified classical kritis and composers to our 20 approved ragas and trace their melodic phrases.',
      completionDialogue: 'The golden manuscripts glow with life! You claim the Composition Key — ascend now to the Gamaka Mountains.',
      mapPos: { x: 745, y: 295 },
      focusRagas: ['shankarabharanam', 'kalyani', 'mohanam', 'hamsadhwani', 'todi', 'bhairavi', 'kambhoji', 'kharaharapriya', 'anandabhairavi', 'abheri', 'saveri', 'begada'],
      levels: [
        { id: 21, worldId: 5, name: 'Musical Gallery',      type: 'explore',    gameTypes: ['raga-detective', 'match-pairs', 'identify-raga'],     desc: 'Tour verified kritis of Tyagaraja, Dikshitar & Syama Sastri.' },
        { id: 22, worldId: 5, name: 'Composition Detective',type: 'puzzle',     gameTypes: ['raga-detective', 'door-puzzle', 'raga-compare'],      desc: 'Follow composer and mood clues to identify each raga.' },
        { id: 23, worldId: 5, name: 'Raga and Song Room',   type: 'listen',     gameTypes: ['match-pairs', 'identify-raga', 'swara-memory'],       desc: 'Pair beloved classical songs with their true ragas.' },
        { id: 24, worldId: 5, name: 'Musical Manuscript',   type: 'puzzle',     gameTypes: ['missing-swara', 'treasure-hunt', 'arohanam'],         desc: 'Restore missing swaras on ancient palm-leaf manuscripts.' },
        { id: 25, worldId: 5, name: 'Composition Guardian', type: 'guardian',   gameTypes: ['raga-detective', 'match-pairs', 'identify-raga', 'raga-compare', 'door-puzzle'], desc: 'Pass 4 of 5 gallery challenges to earn the Composition Key!' }
      ]
    },
    {
      id: 6,
      slug: 'gamaka-mountains',
      name: 'Gamaka Mountains',
      subtitle: 'Advanced Listening & Raga Nuance',
      themeColor: 'linear-gradient(135deg, #3b6f9c 0%, #5aa7d4 100%)',
      accent: '#5aa7d4',
      icon: '⛰️',
      keyId: 'gamaka-key',
      keyName: 'Gamaka Key',
      keyIcon: '🌬️',
      guideName: 'Flute Cloud',
      guideEmoji: '🪈',
      introDialogue: 'Up here among the floating peaks, listen for the subtle curves separating medium and hard ragas like Saveri, Begada, Kapi, and Shanmukhapriya. Remember: plain scales only introduce the notes — true gamakas shine in verified vocal performances!',
      completionDialogue: 'The mountain wind resonates with pure melody! Take the Gamaka Key and approach the Grand Music Palace.',
      mapPos: { x: 895, y: 155 },
      focusRagas: ['todi', 'bhairavi', 'kambhoji', 'kharaharapriya', 'keeravani', 'shanmukhapriya', 'charukesi', 'anandabhairavi', 'kapi', 'abheri', 'saveri', 'begada'],
      levels: [
        { id: 26, worldId: 6, name: 'Pitch Mountain',       type: 'listen',     gameTypes: ['echo', 'identify-raga', 'piano'],                     desc: 'Distinguish subtle R₁/R₂, G₂/G₃, M₁/M₂, D₁/D₂ & N₂/N₃ shifts.' },
        { id: 27, worldId: 6, name: 'Melody Valley',        type: 'compare',    gameTypes: ['raga-compare', 'missing-swara', 'incorrect-swara'],   desc: 'Hear and compare neighboring ragas across misty valleys.' },
        { id: 28, worldId: 6, name: 'Gamaka Cave',          type: 'puzzle',     gameTypes: ['door-puzzle', 'swara-memory', 'raga-detective'],      desc: 'Unravel vakra and bhashanga movements inside the cave.' },
        { id: 29, worldId: 6, name: 'Raga Peaks',           type: 'challenge',  gameTypes: ['identify-raga', 'arohanam', 'avarohanam'],            desc: 'Conquer medium & hard ragas including Saveri and Begada.' },
        { id: 30, worldId: 6, name: 'Mountain Guardian',    type: 'guardian',   gameTypes: ['raga-compare', 'identify-raga', 'avarohanam', 'raga-detective', 'echo'], desc: 'Score 4 of 5 at the summit to receive the Gamaka Key!' }
      ]
    },
    {
      id: 7,
      slug: 'grand-music-palace',
      name: 'Grand Music Palace',
      subtitle: 'Mastery & The Silent Shadow',
      themeColor: 'linear-gradient(135deg, #32215c 0%, #6d55a6 52%, #d49b35 100%)',
      accent: '#d49b35',
      icon: '🏰',
      keyId: 'grand-music-key',
      keyName: 'Grand Music Key',
      keyIcon: '👑',
      guideName: 'Harmony Keeper',
      guideEmoji: '🌟',
      introDialogue: 'Seven glowing gates await inside the Grand Music Palace. Unite everything you learned across all 20 ragas to shatter the Silent Shadow’s seven musical shields!',
      completionDialogue: 'Harmony is restored across SWARA LOKAM! All seven worlds shine brightly, and you are crowned a SWARA LOKAM MASTER!',
      mapPos: { x: 1055, y: 270 },
      focusRagas: ['shankarabharanam', 'kalyani', 'mohanam', 'hamsadhwani', 'mayamalavagowla', 'todi', 'bhairavi', 'kambhoji', 'kharaharapriya', 'keeravani', 'hindolam', 'madhyamavati', 'shanmukhapriya', 'charukesi', 'anandabhairavi', 'kapi', 'abheri', 'suddha-saveri', 'saveri', 'begada'],
      levels: [
        { id: 31, worldId: 7, name: 'Swara Reunion',        type: 'mastery',    gameTypes: ['piano', 'missing-swara', 'incorrect-swara'],          desc: 'Unite all seven swaras across complex ragas.' },
        { id: 32, worldId: 7, name: 'Rhythm Challenge',     type: 'mastery',    gameTypes: ['rhythm', 'rhythm', 'swara-memory'],                   desc: 'Hold steady timing across shifting pulse patterns.' },
        { id: 33, worldId: 7, name: 'Raga Challenge',       type: 'mastery',    gameTypes: ['identify-raga', 'raga-compare', 'raga-detective'],    desc: 'Master comparison across all 20 approved ragas.' },
        { id: 34, worldId: 7, name: 'Musical Intelligence', type: 'mastery',    gameTypes: ['arohanam', 'avarohanam', 'door-puzzle'],              desc: 'Solve the palace’s grand multi-skill puzzle gates.' },
        { id: 35, worldId: 7, name: 'The Silent Shadow',    type: 'final-boss', gameTypes: ['missing-swara', 'rhythm', 'echo', 'raga-detective', 'raga-compare', 'arohanam', 'identify-raga'], desc: 'Break all 7 Musical Shields to defeat the Silent Shadow and earn the Grand Music Key!' }
      ]
    }
  ]);

  const ALL_LEVELS = Object.freeze(WORLDS.flatMap((w) => w.levels));
  const WORLD_BY_ID = Object.freeze(WORLDS.reduce((acc, w) => { acc[w.id] = w; return acc; }, {}));
  const LEVEL_BY_ID = Object.freeze(ALL_LEVELS.reduce((acc, l) => { acc[l.id] = l; return acc; }, {}));

  SL.WORLDS = WORLDS;
  SL.ALL_LEVELS = ALL_LEVELS;
  SL.WORLD_BY_ID = WORLD_BY_ID;
  SL.LEVEL_BY_ID = LEVEL_BY_ID;
})(window.SwaraLokam);
