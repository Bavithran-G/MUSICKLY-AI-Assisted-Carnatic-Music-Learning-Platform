/**
 * Maps MUSICKLY's 19 dataset modules (M01..M19) into 6 progressive Learning Stages.
 * Preserves curriculum.json as the single source of truth — never fabricates lessons.
 */
export const LEARNING_STAGES = [
  {
    stageNumber: 1,
    title: 'Swara Foundations',
    classification: 'Beginner',
    description: 'Seven Swaras, Shruti & pitch, Sarali, Janta, Dhattu Varisais, and basic Tala.',
    moduleIds: ['M01', 'M02', 'M03', 'M04', 'M05', 'M06'],
    levelForQuiz: 1,
    xpReward: 150,
    accent: '#F2762E',
  },
  {
    stageNumber: 2,
    title: 'First Musical Compositions',
    classification: 'Beginner',
    description: 'Alankarams, introduction to Ragas, Geethams, and foundational Swarajatis.',
    moduleIds: ['M07', 'M08', 'M09'],
    levelForQuiz: 2,
    xpReward: 200,
    accent: '#F28D35',
  },
  {
    stageNumber: 3,
    title: 'Rhythm & Musical Patterns',
    classification: 'Intermediate',
    description: 'Sapta Tala, Angas & Kriyas, Chapu Talas, Konakkol, and Jatiswaras.',
    moduleIds: ['M10', 'M11', 'M12'],
    levelForQuiz: 3,
    xpReward: 250,
    accent: '#F25116',
  },
  {
    stageNumber: 4,
    title: 'Raga Expression',
    classification: 'Intermediate',
    description: 'Gamakas, Raga characteristics, Varnam structure, and Varnam practice.',
    moduleIds: ['M13', 'M14', 'M15'],
    levelForQuiz: 3,
    xpReward: 300,
    accent: '#EA580C',
  },
  {
    stageNumber: 5,
    title: 'Composition Mastery',
    classification: 'Advanced',
    description: 'Kriti structure, Musical Trinity, Raga Alapana, and introduction to Niraval.',
    moduleIds: ['M16', 'M17'],
    levelForQuiz: 4,
    xpReward: 350,
    accent: '#C2410C',
  },
  {
    stageNumber: 6,
    title: 'Creative Musicianship',
    classification: 'Advanced',
    description: 'Manodharma, Swarakalpana, Advanced Niraval, Ragam Tanam Pallavi, and concert prep.',
    moduleIds: ['M18', 'M19'],
    levelForQuiz: 5,
    xpReward: 400,
    accent: '#9A3412',
  },
]

export function getStageForModule(moduleId) {
  return (
    LEARNING_STAGES.find((s) => s.moduleIds.includes(moduleId)) ||
    LEARNING_STAGES[0]
  )
}

export function getWorldForLevel(level) {
  return LEARNING_STAGES[Math.max(0, Math.min(LEARNING_STAGES.length - 1, (level || 1) - 1))]
}
