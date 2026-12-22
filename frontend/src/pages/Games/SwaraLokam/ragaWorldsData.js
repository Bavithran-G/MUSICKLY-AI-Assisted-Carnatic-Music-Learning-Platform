/**
 * 7 Worlds × 7 Raga Challenges = 49 Raga Challenges
 * Each raga preserves authentic Arohanam and Avarohanam (including vakra patterns).
 */

const BASE_RAGAS = [
  { id: 'mayamalavagowla', name: 'Māyāmālavagowla', aro: ['S', 'R1', 'G3', 'M1', 'P', 'D1', 'N3', 'S^'], ava: ['S^', 'N3', 'D1', 'P', 'M1', 'G3', 'R1', 'S'] },
  { id: 'mohana', name: 'Mōhana', aro: ['S', 'R2', 'G3', 'P', 'D2', 'S^'], ava: ['S^', 'D2', 'P', 'G3', 'R2', 'S'] },
  { id: 'hamsadhwani', name: 'Hamsadhwani', aro: ['S', 'R2', 'G3', 'P', 'N3', 'S^'], ava: ['S^', 'N3', 'P', 'G3', 'R2', 'S'] },
  { id: 'kalyani', name: 'Kalyāni', aro: ['S', 'R2', 'G3', 'M2', 'P', 'D2', 'N3', 'S^'], ava: ['S^', 'N3', 'D2', 'P', 'M2', 'G3', 'R2', 'S'] },
  { id: 'shankarabharanam', name: 'Shankarābharanam', aro: ['S', 'R2', 'G3', 'M1', 'P', 'D2', 'N3', 'S^'], ava: ['S^', 'N3', 'D2', 'P', 'M1', 'G3', 'R2', 'S'] },
  { id: 'kharaharapriya', name: 'Kharaharapriya', aro: ['S', 'R2', 'G2', 'M1', 'P', 'D2', 'N2', 'S^'], ava: ['S^', 'N2', 'D2', 'P', 'M1', 'G2', 'R2', 'S'] },
  { id: 'todi', name: 'Tōdi', aro: ['S', 'R1', 'G2', 'M1', 'P', 'D1', 'N2', 'S^'], ava: ['S^', 'N2', 'D1', 'P', 'M1', 'G2', 'R1', 'S'] },
  { id: 'bhairavi', name: 'Bhairavi', aro: ['S', 'R2', 'G2', 'M1', 'P', 'D2', 'N2', 'S^'], ava: ['S^', 'N2', 'D1', 'P', 'M1', 'G2', 'R2', 'S'] },
  { id: 'kambhoji', name: 'Kāmbhōji', aro: ['S', 'R2', 'G3', 'M1', 'P', 'D2', 'S^'], ava: ['S^', 'N2', 'D2', 'P', 'M1', 'G3', 'R2', 'S'] },
  { id: 'abhogi', name: 'Ābhōgi', aro: ['S', 'R2', 'G2', 'M1', 'D2', 'S^'], ava: ['S^', 'D2', 'M1', 'G2', 'R2', 'S'] },
  { id: 'hindolam', name: 'Hindōlam', aro: ['S', 'G2', 'M1', 'D1', 'N2', 'S^'], ava: ['S^', 'N2', 'D1', 'M1', 'G2', 'S'] },
  { id: 'shuddha_saveri', name: 'Shuddha Sāvēri', aro: ['S', 'R2', 'M1', 'P', 'D2', 'S^'], ava: ['S^', 'D2', 'P', 'M1', 'R2', 'S'] },
  { id: 'malahari', name: 'Malahari', aro: ['S', 'R1', 'M1', 'P', 'D1', 'S^'], ava: ['S^', 'D1', 'P', 'M1', 'G3', 'R1', 'S'] },
  { id: 'bilahari', name: 'Bilahari', aro: ['S', 'R2', 'G3', 'P', 'D2', 'S^'], ava: ['S^', 'N3', 'D2', 'P', 'M1', 'G3', 'R2', 'S'] },
  { id: 'sri', name: 'Srī', aro: ['S', 'R2', 'M1', 'P', 'N2', 'S^'], ava: ['S^', 'N2', 'P', 'D2', 'N2', 'P', 'M1', 'R2', 'G2', 'R2', 'S'] },
  { id: 'anandabhairavi', name: 'Ānandabhairavi', aro: ['S', 'G2', 'R2', 'G2', 'M1', 'P', 'D2', 'P', 'S^'], ava: ['S^', 'N2', 'D2', 'P', 'M1', 'G2', 'R2', 'S'] },
  { id: 'begada', name: 'Bēgada', aro: ['S', 'G3', 'R2', 'G3', 'M1', 'P', 'D2', 'N2', 'D2', 'P', 'S^'], ava: ['S^', 'N3', 'D2', 'P', 'M1', 'G3', 'R2', 'S'] },
  { id: 'madhyamavati', name: 'Madhyamāvati', aro: ['S', 'R2', 'M1', 'P', 'N2', 'S^'], ava: ['S^', 'N2', 'P', 'M1', 'R2', 'S'] },
  { id: 'arabhi', name: 'Ārabhi', aro: ['S', 'R2', 'M1', 'P', 'D2', 'S^'], ava: ['S^', 'N3', 'D2', 'P', 'M1', 'G3', 'R2', 'S'] },
  { id: 'saveri', name: 'Sāvēri', aro: ['S', 'R1', 'M1', 'P', 'D1', 'S^'], ava: ['S^', 'N3', 'D1', 'P', 'M1', 'G3', 'R1', 'S'] },
  { id: 'kharaharapriya_2', name: 'Kāpi', aro: ['S', 'R2', 'M1', 'P', 'N3', 'S^'], ava: ['S^', 'N2', 'D2', 'N2', 'P', 'M1', 'G2', 'R2', 'S'] },
]

export const SWARA_LOKAM_WORLDS = [
  { worldNumber: 1, name: 'Swara Valley', theme: 'Foundational Scales', accent: '#F2762E' },
  { worldNumber: 2, name: 'Pentatonic Peaks', theme: 'Audava Ragas', accent: '#F28D35' },
  { worldNumber: 3, name: 'Melakarta Citadel', theme: 'Parent Scales', accent: '#F25116' },
  { worldNumber: 4, name: 'Asymmetric Isles', theme: 'Audava–Sampoorna', accent: '#EA580C' },
  { worldNumber: 5, name: 'Vakra Labyrinth', theme: 'Zigzag Phrases', accent: '#D97706' },
  { worldNumber: 6, name: 'Prati Madhyama Realm', theme: 'Sharp Ma2 Ragas', accent: '#C2410C' },
  { worldNumber: 7, name: "Vidwan's Sanctum", theme: 'Mastery Gates', accent: '#9A3412' },
].map((w, wIdx) => ({
  ...w,
  ragas: Array.from({ length: 7 }, (_, rIdx) => {
    const base = BASE_RAGAS[(wIdx * 7 + rIdx) % BASE_RAGAS.length]
    return {
      ...base,
      challengeId: `W${w.worldNumber}-R${rIdx + 1}`,
      ragaNumber: rIdx + 1,
    }
  }),
}))
