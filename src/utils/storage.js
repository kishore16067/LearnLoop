import { normalizeToISODate, parseSessionDate, parseTimeRange } from './dates'

export const STORAGE_KEYS = {
  STUDENTS: 'learnloop_students',
  SESSIONS: 'learnloop_sessions',
  STUDY_CIRCLES: 'learnloop_study_circles',
  CONVERSATIONS: 'learnloop_conversations',
  NOTIFICATIONS: 'learnloop_notifications',
  ACTIVITIES: 'learnloop_activities',
  TRANSACTIONS: 'learnloop_transactions',
  ACTIVE_STUDENT: 'learnloop_active_student_id',
}

/**
 * Safely load parsed JSON data from localStorage with fallback
 */
export function loadFromStorage(key, fallbackValue) {
  try {
    const raw = localStorage.getItem(key)
    if (raw === null || raw === undefined || raw === '') {
      return fallbackValue
    }
    const parsed = JSON.parse(raw)
    if (parsed === null || parsed === undefined) {
      return fallbackValue
    }
    if (Array.isArray(fallbackValue) && !Array.isArray(parsed)) {
      return fallbackValue
    }
    return parsed
  } catch (error) {
    console.error(`[Learnloop Storage] Error parsing key "${key}":`, error)
    return fallbackValue
  }
}

/**
 * Load an array from localStorage, sanitizing each entry and falling back if empty/corrupt.
 */
export function loadSanitizedArray(key, fallbackArray, sanitizeItem) {
  const loaded = loadFromStorage(key, fallbackArray)
  if (!Array.isArray(loaded)) return fallbackArray

  const sanitized = loaded
    .map((item) => (typeof sanitizeItem === 'function' ? sanitizeItem(item) : item))
    .filter(Boolean)

  return sanitized.length > 0 || fallbackArray.length === 0 ? sanitized : fallbackArray
}

export function sanitizeStudent(student) {
  if (!student || typeof student !== 'object' || typeof student.id !== 'string' || !student.name) {
    return null
  }
  const safeCredits =
    typeof student.credits === 'number' && Number.isFinite(student.credits) && student.credits >= 0
      ? student.credits
      : 0
  const safeEarned =
    typeof student.creditsEarned === 'number' && Number.isFinite(student.creditsEarned) && student.creditsEarned >= 0
      ? student.creditsEarned
      : 0
  const safeSpent =
    typeof student.creditsSpent === 'number' && Number.isFinite(student.creditsSpent) && student.creditsSpent >= 0
      ? student.creditsSpent
      : 0
  const numericRating = Number(student.rating)
  const safeRating = Number.isFinite(numericRating) && numericRating >= 1 && numericRating <= 5 ? numericRating : 4.8

  return {
    ...student,
    credits: safeCredits,
    creditsEarned: safeEarned,
    creditsSpent: safeSpent,
    rating: Number(safeRating.toFixed(1)),
    reviewsCount:
      typeof student.reviewsCount === 'number' && Number.isFinite(student.reviewsCount) && student.reviewsCount >= 0
        ? student.reviewsCount
        : 0,
    canTeach: Array.isArray(student.canTeach) ? student.canTeach.filter(Boolean) : [],
    wantsToLearn: Array.isArray(student.wantsToLearn) ? student.wantsToLearn.filter(Boolean) : [],
  }
}

export function sanitizeSession(session) {
  if (!session || typeof session !== 'object' || typeof session.id !== 'string' || !session.tutorId) {
    return null
  }
  const parsedDate = parseSessionDate(session.date)
  const parsedTime = parseTimeRange(session.time)
  if (!parsedDate || !parsedTime) {
    return null
  }

  const validStatuses = ['available', 'upcoming', 'completed', 'cancelled']
  const status = validStatuses.includes(session.status) ? session.status : 'upcoming'

  return {
    ...session,
    date: normalizeToISODate(session.date),
    status,
    cost: typeof session.cost === 'number' && Number.isFinite(session.cost) && session.cost > 0 ? session.cost : 10,
    reward:
      typeof session.reward === 'number' && Number.isFinite(session.reward) && session.reward > 0
        ? session.reward
        : 20,
    refunded: Boolean(session.refunded),
    rewarded: Boolean(session.rewarded || status === 'completed'),
  }
}

export function sanitizeStudyCircle(circle, students = []) {
  if (!circle || typeof circle !== 'object' || typeof circle.id !== 'string' || !circle.name) {
    return null
  }
  const uniqueMembers = Array.isArray(circle.members)
    ? Array.from(new Set(circle.members.filter((m) => typeof m === 'string')))
    : []

  const studentAvatarMap = new Map(students.map((s) => [s.id, s.avatar]))
  const memberAvatars = uniqueMembers
    .map((id) => studentAvatarMap.get(id))
    .filter(Boolean)

  const baseOtherCount =
    typeof circle.baseOtherMembers === 'number' && Number.isFinite(circle.baseOtherMembers) && circle.baseOtherMembers >= 0
      ? circle.baseOtherMembers
      : Math.max(0, (circle.memberCount || uniqueMembers.length) - uniqueMembers.length)

  return {
    ...circle,
    members: uniqueMembers,
    baseOtherMembers: baseOtherCount,
    memberCount: baseOtherCount + uniqueMembers.length,
    memberAvatars: memberAvatars.length > 0 ? memberAvatars : Array.isArray(circle.memberAvatars) ? circle.memberAvatars : [],
    tags: Array.isArray(circle.tags) ? circle.tags : [],
  }
}

export function sanitizeConversation(conv) {
  if (!conv || typeof conv !== 'object' || typeof conv.id !== 'string' || !Array.isArray(conv.participantIds)) {
    return null
  }
  const messages = Array.isArray(conv.messages)
    ? conv.messages.filter((m) => m && typeof m.id === 'string' && typeof m.text === 'string' && m.senderId)
    : []
  const last = messages[messages.length - 1]
  return {
    ...conv,
    participantIds: Array.from(new Set(conv.participantIds.filter((id) => typeof id === 'string'))),
    messages,
    lastMessage: last ? last.text : conv.lastMessage || 'No messages yet',
    lastTimestamp: last ? last.timestamp : conv.lastTimestamp || 'Just now',
  }
}

/**
 * Safely save JSON data to localStorage
 */
export function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch (error) {
    console.error(`[Learnloop Storage] Error saving key "${key}":`, error)
    return false
  }
}

/**
 * Remove an item from localStorage
 */
export function removeFromStorage(key) {
  try {
    localStorage.removeItem(key)
  } catch (error) {
    console.error(`[Learnloop Storage] Error removing key "${key}":`, error)
  }
}

/**
 * Reset all Learnloop-related localStorage items
 */
export function clearAllLearnloopStorage() {
  try {
    Object.values(STORAGE_KEYS).forEach((key) => {
      localStorage.removeItem(key)
    })
    return true
  } catch (error) {
    console.error('[Learnloop Storage] Error clearing storage:', error)
    return false
  }
}
