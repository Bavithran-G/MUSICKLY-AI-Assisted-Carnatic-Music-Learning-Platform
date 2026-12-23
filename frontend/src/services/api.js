
const API_BASE_URL = 'http://127.0.0.1:8000'

export async function getApiStatus() {
  const response = await fetch(`${API_BASE_URL}/api/status`)

  if (!response.ok) {
    throw new Error('Unable to connect to MUSICKLY backend')
  }

  return response.json()
}

async function fetchJson(path) {
  const response = await fetch(`${API_BASE_URL}${path}`)
  if (!response.ok) {
    let detail = `Request failed (${response.status})`
    try {
      const err = await response.json()
      if (err.detail) detail = err.detail
    } catch {
      // ignore non-JSON error bodies
    }
    throw new Error(detail)
  }
  return response.json()
}

export function getCurriculum() {
  return fetchJson('/api/learning/curriculum')
}

export function getLevel(level) {
  return fetchJson(`/api/learning/levels/${level}`)
}

export function getLesson(lessonId) {
  return fetchJson(`/api/learning/lessons/${encodeURIComponent(lessonId)}`)
}

export function getCompositions(params = {}) {
  const query = new URLSearchParams()
  if (params.kind) query.set('kind', params.kind)
  if (params.raga_id) query.set('raga_id', params.raga_id)
  const qs = query.toString()
  return fetchJson(`/api/learning/compositions${qs ? `?${qs}` : ''}`)
}

export function getComposition(compositionId) {
  return fetchJson(`/api/learning/compositions/${encodeURIComponent(compositionId)}`)
}

export function getAssessment(level) {
  return fetchJson(`/api/learning/assessments/${level}`)
}

export function getRagas() {
  return fetchJson('/api/learning/reference/ragas')
}

export function getTalas() {
  return fetchJson('/api/learning/reference/talas')
}

function authHeaders(extra = {}) {
  const token = localStorage.getItem('musickly_auth_token') || ''
  return {
    ...extra,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  }
}

export async function getGamificationState() {
  const response = await fetch(`${API_BASE_URL}/api/gamification/state`, {
    headers: authHeaders(),
  })
  if (!response.ok) throw new Error('Failed to load user progress')
  return response.json()
}

export async function completeLessonReward(lessonId, stars = 1) {
  const response = await fetch(`${API_BASE_URL}/api/gamification/lesson-complete`, {
    method: 'POST',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ lesson_id: lessonId, stars }),
  })
  if (!response.ok) throw new Error('Failed to save lesson progress')
  return response.json()
}

export async function recordPracticeReward({
  activityType,
  activityId,
  title,
  accuracy = 0,
  durationSeconds = 0,
}) {
  const response = await fetch(`${API_BASE_URL}/api/gamification/practice-complete`, {
    method: 'POST',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({
      activity_type: activityType,
      activity_id: activityId,
      title,
      accuracy,
      duration_seconds: durationSeconds,
    }),
  })
  if (!response.ok) throw new Error('Failed to save practice progress')
  return response.json()
}

export async function recordQuizReward({
  quizType,
  quizId,
  title,
  score = 0,
  maxScore = 100,
  accuracy = 0,
  repeatableDaily = false,
}) {
  const response = await fetch(`${API_BASE_URL}/api/gamification/quiz-complete`, {
    method: 'POST',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({
      quiz_type: quizType,
      quiz_id: quizId,
      title,
      score,
      max_score: maxScore,
      accuracy,
      repeatable_daily: repeatableDaily,
    }),
  })
  if (!response.ok) throw new Error('Failed to save quiz progress')
  return response.json()
}

export async function recordChallengeReward() {
  const response = await fetch(`${API_BASE_URL}/api/gamification/challenge-activity`, {
    method: 'POST',
    headers: authHeaders(),
  })
  if (!response.ok) throw new Error('Failed to record challenge activity')
  return response.json()
}

export async function signUpUser(email, password) {
  const response = await fetch(`${API_BASE_URL}/api/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })
  const data = await response.json()
  if (!response.ok) throw new Error(data.detail || 'Sign up failed')
  return data
}

export async function signInUser(email, password) {
  const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })
  const data = await response.json()
  if (!response.ok) throw new Error(data.detail || 'Invalid email or password')
  return data
}

export async function fetchCurrentUser(token) {
  const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!response.ok) throw new Error('Session expired')
  return response.json()
}

export async function signOutUser(token) {
  await fetch(`${API_BASE_URL}/api/auth/logout`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  }).catch(() => {})
}
