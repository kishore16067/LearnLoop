import {
  isDateTimeInPast,
  isSessionInPast,
  normalizeToISODate,
  parseSessionDate,
  parseTimeRange,
} from './dates'

export const CREDIT_COST_JOIN_SESSION = 10
export const CREDIT_REWARD_TEACH_SESSION = 20
export const CREDIT_COST_JOIN_CIRCLE = 0

/**
 * Check if student has sufficient credits to join a session
 */
export function canAffordSession(balance, cost = CREDIT_COST_JOIN_SESSION) {
  return (
    typeof balance === 'number' &&
    Number.isFinite(balance) &&
    balance >= 0 &&
    typeof cost === 'number' &&
    Number.isFinite(cost) &&
    cost > 0 &&
    balance >= cost
  )
}

/**
 * Pure arithmetic deduction with non-negative guarantee
 */
export function deductCredits(currentBalance, amount = CREDIT_COST_JOIN_SESSION) {
  if (typeof currentBalance !== 'number' || !Number.isFinite(currentBalance) || currentBalance < 0) {
    return {
      success: false,
      reason: 'invalid_balance',
      newBalance: 0,
      deducted: 0,
    }
  }

  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) {
    return {
      success: false,
      reason: 'invalid_amount',
      currentBalance,
      newBalance: currentBalance,
      deducted: 0,
    }
  }

  if (currentBalance < amount) {
    return {
      success: false,
      reason: 'insufficient_credits',
      currentBalance,
      required: amount,
      missing: amount - currentBalance,
    }
  }

  const newBalance = Math.max(0, currentBalance - amount)
  return {
    success: true,
    newBalance,
    deducted: amount,
  }
}

/**
 * Pure arithmetic addition for teaching rewards or refunds
 */
export function addCredits(currentBalance, amount = CREDIT_REWARD_TEACH_SESSION) {
  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) {
    const safeCurrent =
      typeof currentBalance === 'number' && Number.isFinite(currentBalance) && currentBalance >= 0
        ? currentBalance
        : 0
    return {
      success: false,
      reason: 'invalid_amount',
      newBalance: safeCurrent,
      earned: 0,
    }
  }

  const safeBalance =
    typeof currentBalance === 'number' && Number.isFinite(currentBalance) && currentBalance >= 0
      ? currentBalance
      : 0
  const newBalance = safeBalance + amount
  return {
    success: true,
    newBalance,
    earned: amount,
  }
}

/**
 * Check whether either participant has an existing upcoming session overlapping the same date & time range
 */
export function findScheduleConflict(sessions = [], { tutorId, learnerId, date, time, excludeSessionId = null }) {
  const targetISO = normalizeToISODate(date)
  const targetRange = parseTimeRange(time)
  if (!targetISO || !targetRange) return null

  return (
    sessions.find((s) => {
      if (!s || s.id === excludeSessionId) return false
      if (s.status !== 'upcoming') return false
      if (normalizeToISODate(s.date) !== targetISO) return false

      const sessionRange = parseTimeRange(s.time)
      if (!sessionRange) return false

      const overlaps =
        targetRange.startMinutes < sessionRange.endMinutes &&
        sessionRange.startMinutes < targetRange.endMinutes
      if (!overlaps) return false

      const involvesTutor =
        tutorId && (s.tutorId === tutorId || s.learnerId === tutorId)
      const involvesLearner =
        learnerId && (s.tutorId === learnerId || s.learnerId === learnerId)

      return Boolean(involvesTutor || involvesLearner)
    }) || null
  )
}

/**
 * Verify whether a new session booking request is valid
 */
export function validateBookingRequest({
  tutor,
  learner,
  skill,
  date,
  time,
  topic,
  sessions = [],
}) {
  if (!learner) {
    return { valid: false, reason: 'not_logged_in', message: 'Please select a student profile first.' }
  }

  if (!tutor) {
    return { valid: false, reason: 'tutor_not_found', message: 'Selected tutor could not be found.' }
  }

  if (tutor.id === learner.id) {
    return { valid: false, reason: 'cannot_book_self', message: 'You cannot book a session with yourself.' }
  }

  if (!skill || !skill.trim()) {
    return { valid: false, reason: 'invalid_skill', message: 'Please select a skill for this session.' }
  }

  const parsedDate = parseSessionDate(date)
  if (!parsedDate) {
    return { valid: false, reason: 'invalid_date', message: 'Please choose a valid session date.' }
  }

  if (!time || !parseTimeRange(time)) {
    return {
      valid: false,
      reason: 'invalid_time',
      message: 'Please choose a valid time range (e.g. 04:00 PM - 05:00 PM) with end time after start time.',
    }
  }

  if (isDateTimeInPast(date, time, new Date(), false)) {
    return {
      valid: false,
      reason: 'past_datetime',
      message: 'Cannot book a session in the past. Please choose a future date and time.',
    }
  }

  if (topic && topic.trim().length > 120) {
    return {
      valid: false,
      reason: 'topic_too_long',
      message: 'Session topic must be 120 characters or fewer.',
    }
  }

  const conflict = findScheduleConflict(sessions, {
    tutorId: tutor.id,
    learnerId: learner.id,
    date,
    time,
  })

  if (conflict) {
    const isSamePair =
      conflict.tutorId === tutor.id && conflict.learnerId === learner.id
    if (isSamePair) {
      return {
        valid: false,
        reason: 'duplicate_booking',
        message: `You already have an upcoming session with ${tutor.name} on this date and time.`,
      }
    }
    const isLearnerBusy =
      conflict.tutorId === learner.id || conflict.learnerId === learner.id
    return {
      valid: false,
      reason: 'schedule_conflict',
      message: isLearnerBusy
        ? 'You already have another upcoming session during this time slot.'
        : `${tutor.name} is already booked during this time slot.`,
    }
  }

  if (!canAffordSession(learner.credits, CREDIT_COST_JOIN_SESSION)) {
    return {
      valid: false,
      reason: 'insufficient_credits',
      required: CREDIT_COST_JOIN_SESSION,
      currentBalance: learner.credits,
      message: 'Not enough learning credits! Teach more to earn +20 credits per session.',
    }
  }

  return { valid: true, cost: CREDIT_COST_JOIN_SESSION }
}

/**
 * Verify whether an existing open session can be joined by a learner
 */
export function validateSessionJoin(session, studentId, currentBalance, allSessions = []) {
  if (!session) {
    return { canJoin: false, reason: 'session_not_found' }
  }

  if (session.tutorId === studentId) {
    return { canJoin: false, reason: 'cannot_join_own_session' }
  }

  if (session.learnerId) {
    return {
      canJoin: false,
      reason: session.learnerId === studentId ? 'already_joined' : 'already_booked',
    }
  }

  if (session.status !== 'available') {
    return { canJoin: false, reason: 'session_unavailable' }
  }

  if (isSessionInPast(session)) {
    return { canJoin: false, reason: 'session_in_past' }
  }

  const conflict = findScheduleConflict(allSessions, {
    tutorId: session.tutorId,
    learnerId: studentId,
    date: session.date,
    time: session.time,
    excludeSessionId: session.id,
  })

  if (conflict) {
    return { canJoin: false, reason: 'schedule_conflict' }
  }

  const cost = session.cost || CREDIT_COST_JOIN_SESSION
  if (!canAffordSession(currentBalance, cost)) {
    return {
      canJoin: false,
      reason: 'insufficient_credits',
      required: cost,
      currentBalance,
    }
  }

  return { canJoin: true, cost }
}

/**
 * Verify whether a teaching session can be completed and rewarded
 */
export function validateTeachingCompletion(session, studentId, now = new Date()) {
  if (!session) {
    return { canComplete: false, reason: 'session_not_found' }
  }

  if (session.tutorId !== studentId) {
    return { canComplete: false, reason: 'not_the_tutor' }
  }

  if (session.status === 'completed' || session.rewarded) {
    return { canComplete: false, reason: 'already_completed' }
  }

  if (session.status === 'cancelled') {
    return { canComplete: false, reason: 'session_cancelled' }
  }

  if (session.status !== 'upcoming') {
    return { canComplete: false, reason: 'session_not_upcoming' }
  }

  if (!session.learnerId) {
    return { canComplete: false, reason: 'no_learner_booked' }
  }

  if (!parseSessionDate(session.date) || !parseTimeRange(session.time)) {
    return { canComplete: false, reason: 'invalid_schedule' }
  }

  if (!isSessionInPast(session, now)) {
    return { canComplete: false, reason: 'session_not_ended' }
  }

  return {
    canComplete: true,
    reward: session.reward || CREDIT_REWARD_TEACH_SESSION,
  }
}

/**
 * Verify whether an upcoming booking can be cancelled and refunded
 */
export function validateSessionCancellation(session, studentId) {
  if (!session) {
    return { canCancel: false, reason: 'session_not_found' }
  }

  if (session.learnerId !== studentId) {
    return { canCancel: false, reason: 'not_the_booking_owner' }
  }

  if (session.status === 'cancelled' || session.refunded) {
    return { canCancel: false, reason: 'already_cancelled' }
  }

  if (session.status === 'completed') {
    return { canCancel: false, reason: 'already_completed' }
  }

  if (session.status !== 'upcoming') {
    return { canCancel: false, reason: 'session_not_cancellable' }
  }

  const refundAmount =
    typeof session.cost === 'number' && Number.isFinite(session.cost) && session.cost > 0
      ? session.cost
      : CREDIT_COST_JOIN_SESSION

  return {
    canCancel: true,
    refundAmount,
  }
}
