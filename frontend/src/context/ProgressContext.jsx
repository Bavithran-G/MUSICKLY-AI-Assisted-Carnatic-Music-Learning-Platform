import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { Sparkles, Trophy, Zap } from 'lucide-react'
import {
  completeLessonReward,
  getGamificationState,
  recordChallengeReward,
  recordPracticeReward,
  recordQuizReward,
} from '../services/api'
import './ProgressContext.css'

const INITIAL_PROGRESS = {
  user_id: null,
  total_xp: 0,
  level_info: {
    level: 1,
    name: 'Musical Beginner',
    min_xp: 0,
    next_level: { level: 2, name: 'Swara Explorer', min_xp: 100 },
    xp_into_level: 0,
    xp_for_next_level: 100,
    progress_pct: 0,
  },
  total_stars: 0,
  current_streak: 0,
  longest_streak: 0,
  completed_lessons: {},
  completed_lessons_count: 0,
  completed_courses: [],
  completed_courses_count: 0,
  achievements: [],
  daily_quests: [],
  practice_history: [],
  quiz_history: [],
  practice_count: 0,
  quiz_count: 0,
  average_accuracy: 0,
}

const ProgressContext = createContext(null)

export function ProgressProvider({ authToken, children }) {
  const [progress, setProgress] = useState(INITIAL_PROGRESS)
  const [loading, setLoading] = useState(false)
  const [rewardBanner, setRewardBanner] = useState(null)

  const triggerRewardFeedback = useCallback((updated) => {
    if (!updated) return
    if (updated.leveled_up || updated.earned_xp > 0 || (updated.newly_unlocked && updated.newly_unlocked.length > 0)) {
      setRewardBanner({
        xp: updated.earned_xp || 0,
        leveledUp: Boolean(updated.leveled_up),
        levelName: updated.level_info?.name || '',
        levelNum: updated.level_info?.level || 1,
        achievements: updated.newly_unlocked || [],
        key: Date.now(),
      })
    }
  }, [])

  useEffect(() => {
    if (!rewardBanner) return
    const t = setTimeout(() => setRewardBanner(null), 3800)
    return () => clearTimeout(t)
  }, [rewardBanner])

  const refreshProgress = useCallback(async () => {
    if (!authToken) {
      setProgress(INITIAL_PROGRESS)
      return INITIAL_PROGRESS
    }
    setLoading(true)
    try {
      const state = await getGamificationState()
      setProgress(state)
      return state
    } catch (err) {
      console.error('Failed to load user progress:', err)
      return null
    } finally {
      setLoading(false)
    }
  }, [authToken])

  useEffect(() => {
    if (!authToken) {
      setProgress(INITIAL_PROGRESS)
      return
    }
    refreshProgress()
  }, [authToken, refreshProgress])

  const completeLesson = useCallback(
    async (lessonId, stars = 1) => {
      const updated = await completeLessonReward(lessonId, stars)
      setProgress(updated)
      triggerRewardFeedback(updated)
      return updated
    },
    [triggerRewardFeedback]
  )

  const completePractice = useCallback(
    async (payload) => {
      const updated = await recordPracticeReward(payload)
      setProgress(updated)
      triggerRewardFeedback(updated)
      return updated
    },
    [triggerRewardFeedback]
  )

  const completeQuiz = useCallback(
    async (payload) => {
      const updated = await recordQuizReward(payload)
      setProgress(updated)
      triggerRewardFeedback(updated)
      return updated
    },
    [triggerRewardFeedback]
  )

  const completeChallenge = useCallback(async () => {
    const updated = await recordChallengeReward()
    setProgress(updated)
    triggerRewardFeedback(updated)
    return updated
  }, [triggerRewardFeedback])

  return (
    <ProgressContext.Provider
      value={{
        progress,
        loading,
        refreshProgress,
        completeLesson,
        completePractice,
        completeQuiz,
        completeChallenge,
      }}
    >
      {children}

      {rewardBanner && (
        <div className="musickly-reward-toast" key={rewardBanner.key} role="status" aria-live="polite">
          <div className="musickly-reward-icon">
            {rewardBanner.leveledUp ? <Trophy size={18} /> : <Zap size={18} />}
          </div>
          <div className="musickly-reward-text">
            {rewardBanner.leveledUp ? (
              <strong>
                Level Up! Lv. {rewardBanner.levelNum} — {rewardBanner.levelName}
              </strong>
            ) : (
              <strong>Progress Saved</strong>
            )}
            <span>
              {rewardBanner.xp > 0 ? `+${rewardBanner.xp} XP earned` : 'Stars & mastery updated'}
              {rewardBanner.achievements.length > 0 && (
                <>
                  {' '}
                  · <Sparkles size={12} style={{ verticalAlign: 'middle' }} /> Achievement unlocked!
                </>
              )}
            </span>
          </div>
        </div>
      )}
    </ProgressContext.Provider>
  )
}

export function useProgress() {
  const ctx = useContext(ProgressContext)
  if (!ctx) {
    throw new Error('useProgress must be used within a ProgressProvider')
  }
  return ctx
}
