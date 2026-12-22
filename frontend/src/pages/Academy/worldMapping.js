/**
 * Maps MUSICKLY's 5 dataset levels into progressive Musical Worlds.
 * Never fabricates lessons — only organizes real modules/lessons from curriculum.json.
 */
export const MUSICAL_WORLDS = [
  {
    worldNumber: 1,
    level: 1,
    title: 'Swara Valley',
    subtitle: 'Musical Foundations',
    difficulty: 'Absolute Beginner',
    description: 'Discover the seven swaras, shruti, and the building blocks of Carnatic melody.',
    accent: '#7c3aed',
  },
  {
    worldNumber: 2,
    level: 2,
    title: 'Swara Trails',
    subtitle: 'Basic Vocal Exercises',
    difficulty: 'Beginner',
    description: 'Build pitch stability and vocal control through Sarali, Jantai, and Dhattu varisais.',
    accent: '#6d28d9',
  },
  {
    worldNumber: 3,
    level: 3,
    title: 'Melody Mountains',
    subtitle: 'Alankaras & Geethams',
    difficulty: 'Intermediate',
    description: 'Master structured tala patterns, alankaras, and your first melodic compositions.',
    accent: '#5b21b6',
  },
  {
    worldNumber: 4,
    level: 4,
    title: 'Raga Explorers',
    subtitle: 'Understanding Ragas',
    difficulty: 'Upper Intermediate',
    description: 'Explore arohanam, avarohanam, melakartas, and janya raga identities.',
    accent: '#4c1d95',
  },
  {
    worldNumber: 5,
    level: 5,
    title: "Vidwan's Path",
    subtitle: 'Advanced Practice',
    difficulty: 'Advanced',
    description: 'Develop independent musicality, gamaka awareness, and concert-level understanding.',
    accent: '#3b0764',
  },
]

export function getWorldForLevel(level) {
  return MUSICAL_WORLDS.find((w) => w.level === level) || MUSICAL_WORLDS[0]
}
