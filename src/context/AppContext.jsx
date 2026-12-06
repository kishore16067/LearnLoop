import { createContext, useContext, useState, useEffect, useMemo, useCallback, useRef } from 'react'
import { DEMO_STUDENTS } from '../data/students'
import { createInitialSessions } from '../data/sessions'
import { createInitialStudyCircles } from '../data/studyCircles'
import { INITIAL_CONVERSATIONS } from '../data/messages'
import {
  STORAGE_KEYS,
  loadFromStorage,
  loadSanitizedArray,
  sanitizeStudent,
  sanitizeSession,
  sanitizeStudyCircle,
  sanitizeConversation,
  saveToStorage,
  clearAllLearnloopStorage,
} from '../utils/storage'
import {
  CREDIT_COST_JOIN_SESSION,
  CREDIT_REWARD_TEACH_SESSION,
  deductCredits,
  addCredits,
  findScheduleConflict,
  validateBookingRequest,
  validateSessionJoin,
  validateTeachingCompletion,
  validateSessionCancellation,
} from '../utils/credits'
import {
  formatCurrentTime,
  formatDisplayDate,
  getRelativeDateISO,
  isSessionInPast,
  normalizeToISODate,
} from '../utils/dates'

const AppContext = createContext(null)

function createInitialNotifications(baseDate = new Date()) {
  const tomorrowDisplay = formatDisplayDate(getRelativeDateISO(1, baseDate))
  return [
    {
      id: 'notif-1',
      studentId: 'aanya',
      title: 'Welcome to LEARNLOOP!',
      message: 'You have 120 learning credits to start booking sessions and joining circles.',
      timestamp: '1 hour ago',
      unread: true,
      type: 'welcome',
    },
    {
      id: 'notif-2',
      studentId: 'aanya',
      title: 'New Session Booked',
      message: `Arjun Rao booked your "Binary Search Trees & Heap Operations" session for ${tomorrowDisplay}.`,
      timestamp: '2 hours ago',
      unread: true,
      type: 'session',
    },
    {
      id: 'notif-3',
      studentId: 'rohan',
      title: 'Welcome to LEARNLOOP!',
      message: 'You have 90 learning credits available to trade math and C programming skills.',
      timestamp: '1 hour ago',
      unread: true,
      type: 'welcome',
    },
    {
      id: 'notif-4',
      studentId: 'meera',
      title: 'Session Request Accepted',
      message: 'Aanya Sharma joined your "Figma Design Systems" mentorship slot.',
      timestamp: '3 hours ago',
      unread: true,
      type: 'session',
    },
    {
      id: 'notif-5',
      studentId: 'arjun',
      title: 'Credits Balance Update',
      message: 'You currently have 110 credits to spend on data structures learning.',
      timestamp: '4 hours ago',
      unread: true,
      type: 'credits',
    },
    {
      id: 'notif-6',
      studentId: 'kabir',
      title: 'Study Circle Reminder',
      message: 'Database Fundamentals circle meets this week at 05:00 PM.',
      timestamp: '5 hours ago',
      unread: true,
      type: 'circle',
    },
  ]
}

function createInitialActivities() {
  return [
    {
      id: 'act-1',
      studentId: 'aanya',
      text: 'Earned 20 credits teaching Object-Oriented Java Architecture',
      timestamp: '4 days ago',
      type: 'earn',
    },
    {
      id: 'act-2',
      studentId: 'aanya',
      text: 'Joined the Data Structures & Algorithms Study Circle',
      timestamp: '3 days ago',
      type: 'circle',
    },
    {
      id: 'act-3',
      studentId: 'aanya',
      text: 'Spent 10 credits learning SQL Joins from Kabir Khan',
      timestamp: '2 days ago',
      type: 'spend',
    },
    {
      id: 'act-4',
      studentId: 'rohan',
      text: 'Joined the Mathematics Study Circle',
      timestamp: 'Yesterday',
      type: 'circle',
    },
    {
      id: 'act-5',
      studentId: 'rohan',
      text: 'Earned 20 credits teaching Linear Transformations',
      timestamp: '2 days ago',
      type: 'earn',
    },
    {
      id: 'act-6',
      studentId: 'meera',
      text: 'Earned 20 credits hosting UI/UX Auto-Layout Workshop',
      timestamp: 'Yesterday',
      type: 'earn',
    },
    {
      id: 'act-7',
      studentId: 'arjun',
      text: 'Joined Web Development Beginners circle',
      timestamp: 'Yesterday',
      type: 'circle',
    },
    {
      id: 'act-8',
      studentId: 'kabir',
      text: 'Joined Database Fundamentals group',
      timestamp: 'Yesterday',
      type: 'circle',
    },
  ]
}

function createInitialTransactions(baseDate = new Date()) {
  const fourDaysAgo = formatDisplayDate(getRelativeDateISO(-4, baseDate))
  const twoDaysAgo = formatDisplayDate(getRelativeDateISO(-2, baseDate))
  return [
    {
      id: 'tx-2',
      studentId: 'aanya',
      type: 'spend',
      amount: 10,
      balanceAfter: 120,
      description: 'Learned "Complex SQL Joins" from Kabir Khan',
      sessionId: 'session-10',
      timestamp: twoDaysAgo,
    },
    {
      id: 'tx-1',
      studentId: 'aanya',
      type: 'earn',
      amount: 20,
      balanceAfter: 130,
      description: 'Taught "Object-Oriented Java Architecture" to Rohan Mehta',
      sessionId: 'session-9',
      timestamp: fourDaysAgo,
    },
    {
      id: 'tx-3',
      studentId: 'rohan',
      type: 'spend',
      amount: 10,
      balanceAfter: 90,
      description: 'Joined "Object-Oriented Java Architecture" with Aanya Sharma',
      sessionId: 'session-9',
      timestamp: fourDaysAgo,
    },
    {
      id: 'tx-4',
      studentId: 'kabir',
      type: 'earn',
      amount: 20,
      balanceAfter: 80,
      description: 'Taught "Complex SQL Joins" to Aanya Sharma',
      sessionId: 'session-10',
      timestamp: twoDaysAgo,
    },
    {
      id: 'tx-5',
      studentId: 'meera',
      type: 'earn',
      amount: 20,
      balanceAfter: 140,
      description: 'Hosted "UI/UX Auto-Layout Workshop"',
      sessionId: null,
      timestamp: twoDaysAgo,
    },
    {
      id: 'tx-6',
      studentId: 'arjun',
      type: 'spend',
      amount: 10,
      balanceAfter: 110,
      description: 'Booked "Binary Search Trees & Heap Operations" with Aanya Sharma',
      sessionId: 'session-1',
      timestamp: '2 hours ago',
    },
  ]
}

function cloneDemoStudents() {
  return DEMO_STUDENTS.map((s) => ({
    ...s,
    canTeach: [...s.canTeach],
    wantsToLearn: [...s.wantsToLearn],
  }))
}

function cloneInitialConversations() {
  return INITIAL_CONVERSATIONS.map((c) => ({
    ...c,
    participantIds: [...c.participantIds],
    messages: c.messages.map((m) => ({ ...m })),
  }))
}

function createId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
}

export function AppProvider({ children }) {
  // 1. Students State
  const [students, setStudents] = useState(() =>
    loadSanitizedArray(STORAGE_KEYS.STUDENTS, cloneDemoStudents(), sanitizeStudent)
  )

  // 2. Active Student ID State (validated against loaded students)
  const [currentStudentId, setCurrentStudentId] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ACTIVE_STUDENT)
      if (!saved) return null
      const loadedStudents = loadSanitizedArray(
        STORAGE_KEYS.STUDENTS,
        cloneDemoStudents(),
        sanitizeStudent
      )
      return loadedStudents.some((s) => s.id === saved) ? saved : null
    } catch {
      return null
    }
  })

  // 3. Sessions State
  const [sessions, setSessions] = useState(() =>
    loadSanitizedArray(STORAGE_KEYS.SESSIONS, createInitialSessions(), sanitizeSession)
  )

  // 4. Study Circles State
  const [studyCircles, setStudyCircles] = useState(() => {
    const initialStudents = loadSanitizedArray(
      STORAGE_KEYS.STUDENTS,
      cloneDemoStudents(),
      sanitizeStudent
    )
    return loadSanitizedArray(
      STORAGE_KEYS.STUDY_CIRCLES,
      createInitialStudyCircles(),
      (circle) => sanitizeStudyCircle(circle, initialStudents)
    )
  })

  // 5. Conversations State
  const [conversations, setConversations] = useState(() =>
    loadSanitizedArray(
      STORAGE_KEYS.CONVERSATIONS,
      cloneInitialConversations(),
      sanitizeConversation
    )
  )

  // 6. Notifications State
  const [notifications, setNotifications] = useState(() =>
    loadFromStorage(STORAGE_KEYS.NOTIFICATIONS, createInitialNotifications())
  )

  // 7. Recent Activities State
  const [activities, setActivities] = useState(() =>
    loadFromStorage(STORAGE_KEYS.ACTIVITIES, createInitialActivities())
  )

  // 8. Credit Transactions Ledger State
  const [transactions, setTransactions] = useState(() =>
    loadFromStorage(STORAGE_KEYS.TRANSACTIONS, createInitialTransactions())
  )

  // 9. Ephemeral Toast State
  const [toasts, setToasts] = useState([])

  // Synchronous action lock to prevent double deductions/rewards/refunds on rapid double clicks
  const activeMutationsRef = useRef(new Set())
  const studentsRef = useRef(students)
  const sessionsRef = useRef(sessions)
  const studyCirclesRef = useRef(studyCircles)

  useEffect(() => {
    studentsRef.current = students
  }, [students])

  useEffect(() => {
    sessionsRef.current = sessions
  }, [sessions])

  useEffect(() => {
    studyCirclesRef.current = studyCircles
  }, [studyCircles])

  const showToast = useCallback(({ title, message, type = 'success' }) => {
    const id = createId('toast')
    const newToast = { id, title, message, type }
    setToasts((prev) => [...prev, newToast])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 4000)
  }, [])

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const markAllNotificationsAsRead = useCallback(() => {
    setNotifications((prev) =>
      prev.map((n) =>
        n.studentId === currentStudentId || !n.studentId
          ? { ...n, unread: false }
          : n
      )
    )
  }, [currentStudentId])

  // Auto-persist changes to localStorage
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.STUDENTS, students)
  }, [students])

  useEffect(() => {
    try {
      if (currentStudentId) {
        localStorage.setItem(STORAGE_KEYS.ACTIVE_STUDENT, currentStudentId)
      } else {
        localStorage.removeItem(STORAGE_KEYS.ACTIVE_STUDENT)
      }
    } catch (error) {
      console.error('[Learnloop Storage] Error persisting active student:', error)
    }
  }, [currentStudentId])

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.SESSIONS, sessions)
  }, [sessions])

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.STUDY_CIRCLES, studyCircles)
  }, [studyCircles])

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.CONVERSATIONS, conversations)
  }, [conversations])

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.NOTIFICATIONS, notifications)
  }, [notifications])

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.ACTIVITIES, activities)
  }, [activities])

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.TRANSACTIONS, transactions)
  }, [transactions])

  // Current active student object
  const currentStudent = useMemo(() => {
    return students.find((s) => s.id === currentStudentId) || null
  }, [students, currentStudentId])

  // Authentication actions
  const loginAs = useCallback((studentId) => {
    const target = studentsRef.current.find((s) => s.id === studentId)
    if (!target) return false
    setCurrentStudentId(studentId)
    try {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_STUDENT, studentId)
    } catch {
      // handled by effect fallback
    }
    return true
  }, [])

  const logout = useCallback(() => {
    setCurrentStudentId(null)
    try {
      localStorage.removeItem(STORAGE_KEYS.ACTIVE_STUDENT)
    } catch {
      // ignore storage failure
    }
  }, [])

  // Helper to add activity
  const logActivity = useCallback((studentId, text, type = 'info') => {
    const newAct = {
      id: createId('act'),
      studentId,
      text,
      timestamp: formatCurrentTime(),
      type,
    }
    setActivities((prev) => [newAct, ...prev])
  }, [])

  // Helper to add notification
  const sendNotification = useCallback((studentId, title, message, type = 'info') => {
    const newNotif = {
      id: createId('notif'),
      studentId,
      title,
      message,
      timestamp: formatCurrentTime(),
      unread: true,
      type,
    }
    setNotifications((prev) => [newNotif, ...prev])
  }, [])

  // Helper to record credit transaction
  const recordTransaction = useCallback(
    ({ studentId, type, amount, balanceAfter, description, sessionId = null }) => {
      const entry = {
        id: createId('tx'),
        studentId,
        type,
        amount,
        balanceAfter,
        description,
        sessionId,
        timestamp: `${formatDisplayDate(getRelativeDateISO(0))}, ${formatCurrentTime()}`,
      }
      setTransactions((prev) => [entry, ...prev])
    },
    []
  )

  // Check slot availability for a tutor and current learner
  const getSlotAvailability = useCallback(
    (tutorId, date, time) => {
      if (!date || !time) return { available: true, reason: null }
      const conflict = findScheduleConflict(sessionsRef.current, {
        tutorId,
        learnerId: currentStudentId,
        date,
        time,
      })
      if (!conflict) return { available: true, reason: null }
      const isLearnerConflict =
        currentStudentId &&
        (conflict.tutorId === currentStudentId || conflict.learnerId === currentStudentId)
      return {
        available: false,
        reason: isLearnerConflict ? 'Your Schedule Conflict' : 'Tutor Already Booked',
      }
    },
    [currentStudentId]
  )

  // 1. Join an Existing Learning Session (-10 credits)
  const joinLearningSession = useCallback(
    (sessionId) => {
      if (!currentStudent) {
        return { success: false, reason: 'not_logged_in', message: 'Please log in first.' }
      }

      const lockKey = `join:${sessionId}`
      if (activeMutationsRef.current.has(lockKey)) {
        return { success: false, reason: 'already_processing' }
      }
      activeMutationsRef.current.add(lockKey)

      try {
        const latestStudents = studentsRef.current
        const latestSessions = sessionsRef.current
        const latestStudent = latestStudents.find((s) => s.id === currentStudent.id)
        const session = latestSessions.find((s) => s.id === sessionId)

        const validation = validateSessionJoin(
          session,
          latestStudent?.id,
          latestStudent?.credits,
          latestSessions
        )

        if (!validation.canJoin) {
          if (validation.reason === 'insufficient_credits') {
            showToast({
              title: 'Not enough learning credits!',
              message: 'Teach more, earn more credits! 10 credits required to join.',
              type: 'error',
            })
          } else if (validation.reason === 'session_in_past') {
            showToast({
              title: 'Session Expired',
              message: 'This session date/time has already passed and cannot be joined.',
              type: 'error',
            })
          } else if (validation.reason === 'schedule_conflict') {
            showToast({
              title: 'Schedule Conflict',
              message: 'You already have another upcoming session during this time slot.',
              type: 'error',
            })
          } else if (validation.reason === 'already_joined' || validation.reason === 'already_booked') {
            showToast({
              title: 'Slot Unavailable',
              message: 'This session has already been booked.',
              type: 'info',
            })
          }
          return {
            success: false,
            reason: validation.reason,
            required: validation.required,
            currentBalance: latestStudent?.credits ?? 0,
          }
        }

        const cost = validation.cost || CREDIT_COST_JOIN_SESSION
        const deduction = deductCredits(latestStudent.credits, cost)

        if (!deduction.success) {
          showToast({
            title: 'Not enough learning credits!',
            message: 'Teach more, earn more credits! 10 credits required.',
            type: 'error',
          })
          return {
            success: false,
            reason: deduction.reason,
            currentBalance: latestStudent.credits,
          }
        }

        const updatedStudents = latestStudents.map((s) =>
          s.id === latestStudent.id
            ? {
                ...s,
                credits: deduction.newBalance,
                creditsSpent: (s.creditsSpent || 0) + cost,
              }
            : s
        )
        const updatedSessions = latestSessions.map((s) =>
          s.id === sessionId
            ? {
                ...s,
                status: 'upcoming',
                learnerId: latestStudent.id,
                learnerName: latestStudent.name,
                learnerAvatar: latestStudent.avatar,
              }
            : s
        )

        studentsRef.current = updatedStudents
        sessionsRef.current = updatedSessions
        setStudents(updatedStudents)
        setSessions(updatedSessions)

        recordTransaction({
          studentId: latestStudent.id,
          type: 'spend',
          amount: cost,
          balanceAfter: deduction.newBalance,
          description: `Joined "${session.topic}" with ${session.tutorName}`,
          sessionId,
        })

        sendNotification(
          latestStudent.id,
          `Session Booked (-${cost} Credits)`,
          `You successfully joined "${session.topic}" with ${session.tutorName} on ${formatDisplayDate(session.date)}.`,
          'session'
        )
        if (session.tutorId) {
          sendNotification(
            session.tutorId,
            'Learner Joined Your Session',
            `${latestStudent.name} joined your "${session.topic}" session on ${formatDisplayDate(session.date)}.`,
            'session'
          )
        }
        logActivity(
          latestStudent.id,
          `Joined "${session.topic}" with ${session.tutorName} (-${cost} credits)`,
          'spend'
        )

        showToast({
          title: `Session Booked (-${cost} Credits)`,
          message: `You successfully joined "${session.topic}".`,
          type: 'success',
        })

        return { success: true, newBalance: deduction.newBalance }
      } finally {
        setTimeout(() => activeMutationsRef.current.delete(lockKey), 0)
      }
    },
    [currentStudent, recordTransaction, sendNotification, logActivity, showToast]
  )

  // 2. Book a New Session from Tutor Profile (-10 credits)
  const bookNewSession = useCallback(
    ({ tutorId, skill, date, time, topic }) => {
      if (!currentStudent) {
        return { success: false, reason: 'not_logged_in', message: 'Please log in first.' }
      }

      const normalizedDate = normalizeToISODate(date)
      const lockKey = `book:${currentStudent.id}:${tutorId}:${normalizedDate}:${time}`
      if (activeMutationsRef.current.has(lockKey)) {
        return { success: false, reason: 'already_processing', message: 'Booking is already in progress.' }
      }
      activeMutationsRef.current.add(lockKey)

      try {
        const latestStudents = studentsRef.current
        const latestSessions = sessionsRef.current
        const latestStudent = latestStudents.find((s) => s.id === currentStudent.id)
        const tutor = latestStudents.find((s) => s.id === tutorId)

        const validation = validateBookingRequest({
          tutor,
          learner: latestStudent,
          skill,
          date: normalizedDate,
          time,
          topic,
          sessions: latestSessions,
        })

        if (!validation.valid) {
          if (validation.reason === 'insufficient_credits') {
            showToast({
              title: 'Not enough learning credits!',
              message: validation.message,
              type: 'error',
            })
          } else {
            showToast({
              title: 'Unable to Book Session',
              message: validation.message,
              type: 'error',
            })
          }
          return {
            success: false,
            reason: validation.reason,
            message: validation.message,
            required: validation.required,
            currentBalance: latestStudent?.credits ?? 0,
          }
        }

        const cost = validation.cost || CREDIT_COST_JOIN_SESSION
        const deduction = deductCredits(latestStudent.credits, cost)

        if (!deduction.success) {
          showToast({
            title: 'Not enough learning credits!',
            message: 'Teach more, earn more credits! 10 credits required to book.',
            type: 'error',
          })
          return {
            success: false,
            reason: deduction.reason,
            message: 'Not enough learning credits! 10 credits required.',
            required: cost,
            currentBalance: latestStudent.credits,
          }
        }

        const cleanTopic = (topic && topic.trim()) || `${skill} 1-on-1 Mentorship`
        const newSession = {
          id: createId('session'),
          topic: cleanTopic,
          skill: skill.trim(),
          tutorId: tutor.id,
          tutorName: tutor.name,
          tutorAvatar: tutor.avatar,
          learnerId: latestStudent.id,
          learnerName: latestStudent.name,
          learnerAvatar: latestStudent.avatar,
          date: normalizedDate,
          time,
          duration: '60 mins',
          cost,
          reward: CREDIT_REWARD_TEACH_SESSION,
          type: '1-on-1 Mentorship',
          status: 'upcoming',
          refunded: false,
          rewarded: false,
          description: `Individual peer tutoring session focusing on ${skill.trim()} concepts and problem solving.`,
        }

        const updatedStudents = latestStudents.map((s) =>
          s.id === latestStudent.id
            ? {
                ...s,
                credits: deduction.newBalance,
                creditsSpent: (s.creditsSpent || 0) + cost,
              }
            : s
        )
        const updatedSessions = [newSession, ...latestSessions]

        studentsRef.current = updatedStudents
        sessionsRef.current = updatedSessions
        setStudents(updatedStudents)
        setSessions(updatedSessions)

        const displayDate = formatDisplayDate(normalizedDate)

        recordTransaction({
          studentId: latestStudent.id,
          type: 'spend',
          amount: cost,
          balanceAfter: deduction.newBalance,
          description: `Booked "${cleanTopic}" with ${tutor.name} (${displayDate})`,
          sessionId: newSession.id,
        })

        sendNotification(
          latestStudent.id,
          `Session Booked (-${cost} Credits)`,
          `Booked "${newSession.topic}" with ${tutor.name} on ${displayDate}.`,
          'session'
        )
        sendNotification(
          tutor.id,
          'New Session Booked',
          `${latestStudent.name} booked "${newSession.topic}" on ${displayDate} (${time}).`,
          'session'
        )
        logActivity(
          latestStudent.id,
          `Booked "${skill}" session with ${tutor.name} (-${cost} credits)`,
          'spend'
        )

        showToast({
          title: `Session Booked (-${cost} Credits)`,
          message: `Booked "${newSession.topic}" with ${tutor.name} on ${displayDate}.`,
          type: 'success',
        })

        return { success: true, session: newSession, newBalance: deduction.newBalance }
      } finally {
        setTimeout(() => activeMutationsRef.current.delete(lockKey), 0)
      }
    },
    [currentStudent, recordTransaction, sendNotification, logActivity, showToast]
  )

  // 3. Complete Teaching Session (+20 credits rewarded to tutor)
  const completeTeachingSession = useCallback(
    (sessionId) => {
      if (!currentStudent) {
        return { success: false, reason: 'not_logged_in' }
      }

      const lockKey = `complete:${sessionId}`
      if (activeMutationsRef.current.has(lockKey)) {
        return { success: false, reason: 'already_processing' }
      }
      activeMutationsRef.current.add(lockKey)

      try {
        const latestStudents = studentsRef.current
        const latestSessions = sessionsRef.current
        const latestStudent = latestStudents.find((s) => s.id === currentStudent.id)
        const session = latestSessions.find((s) => s.id === sessionId)

        const validation = validateTeachingCompletion(session, latestStudent?.id)

        if (!validation.canComplete) {
          if (validation.reason === 'already_completed') {
            showToast({
              title: 'Already Completed',
              message: 'Credits for this session have already been awarded.',
              type: 'info',
            })
          } else if (validation.reason === 'session_not_ended') {
            showToast({
              title: 'Session Not Ended Yet',
              message: 'You can complete this session and claim +20 credits after its scheduled end time.',
              type: 'error',
            })
          } else if (validation.reason === 'invalid_schedule') {
            showToast({
              title: 'Invalid Session Schedule',
              message: 'This session has an invalid date or time and cannot be completed.',
              type: 'error',
            })
          }
          return { success: false, reason: validation.reason }
        }

        const reward = validation.reward || CREDIT_REWARD_TEACH_SESSION
        const addition = addCredits(latestStudent.credits, reward)
        if (!addition.success) {
          return { success: false, reason: addition.reason }
        }

        const updatedStudents = latestStudents.map((s) =>
          s.id === latestStudent.id
            ? {
                ...s,
                credits: addition.newBalance,
                creditsEarned: (s.creditsEarned || 0) + reward,
              }
            : s
        )

        const updatedSessions = latestSessions.map((s) =>
          s.id === sessionId
            ? {
                ...s,
                status: 'completed',
                rewarded: true,
                completedAt: new Date().toISOString(),
              }
            : s
        )

        studentsRef.current = updatedStudents
        sessionsRef.current = updatedSessions
        setStudents(updatedStudents)
        setSessions(updatedSessions)

        recordTransaction({
          studentId: latestStudent.id,
          type: 'earn',
          amount: reward,
          balanceAfter: addition.newBalance,
          description: `Completed teaching "${session.topic}"`,
          sessionId,
        })

        sendNotification(
          latestStudent.id,
          `Session Completed (+${reward} Credits)`,
          `You completed teaching "${session.topic}". ${reward} learning credits awarded!`,
          'credits'
        )
        if (session.learnerId) {
          sendNotification(
            session.learnerId,
            'Session Completed',
            `Your session "${session.topic}" with ${latestStudent.name} is completed. Rate your experience!`,
            'session'
          )
        }
        logActivity(
          latestStudent.id,
          `Completed teaching "${session.skill}" (+${reward} credits)`,
          'earn'
        )

        showToast({
          title: `Session Completed (+${reward} Credits)`,
          message: `Earned ${reward} credits teaching "${session.topic}"!`,
          type: 'success',
        })

        return { success: true, newBalance: addition.newBalance, reward }
      } finally {
        setTimeout(() => activeMutationsRef.current.delete(lockKey), 0)
      }
    },
    [currentStudent, recordTransaction, sendNotification, logActivity, showToast]
  )

  // 4. Cancel Upcoming Booking (refunds the learner's 10-credit booking fee once)
  const cancelSession = useCallback(
    (sessionId) => {
      if (!currentStudent) {
        return { success: false, reason: 'not_logged_in' }
      }

      const lockKey = `cancel:${sessionId}`
      if (activeMutationsRef.current.has(lockKey)) {
        return { success: false, reason: 'already_processing' }
      }
      activeMutationsRef.current.add(lockKey)

      try {
        const latestStudents = studentsRef.current
        const latestSessions = sessionsRef.current
        const latestStudent = latestStudents.find((s) => s.id === currentStudent.id)
        const session = latestSessions.find((s) => s.id === sessionId)

        const validation = validateSessionCancellation(session, latestStudent?.id)
        if (!validation.canCancel) {
          return { success: false, reason: validation.reason }
        }

        const refundAmount = validation.refundAmount
        const refundResult = addCredits(latestStudent.credits, refundAmount)
        if (!refundResult.success) {
          return { success: false, reason: refundResult.reason }
        }

        const updatedStudents = latestStudents.map((s) =>
          s.id === latestStudent.id
            ? {
                ...s,
                credits: refundResult.newBalance,
                creditsSpent: Math.max(0, (s.creditsSpent || 0) - refundAmount),
              }
            : s
        )

        const updatedSessions = latestSessions.map((s) =>
          s.id === sessionId
            ? {
                ...s,
                status: 'cancelled',
                refunded: true,
                refundedAmount: refundAmount,
                cancelledAt: new Date().toISOString(),
              }
            : s
        )

        studentsRef.current = updatedStudents
        sessionsRef.current = updatedSessions
        setStudents(updatedStudents)
        setSessions(updatedSessions)

        recordTransaction({
          studentId: latestStudent.id,
          type: 'refund',
          amount: refundAmount,
          balanceAfter: refundResult.newBalance,
          description: `Refund for cancelled session "${session.topic}"`,
          sessionId,
        })

        sendNotification(
          latestStudent.id,
          `Session Cancelled (+${refundAmount} Credits Refunded)`,
          `Booking for "${session.topic}" was cancelled and ${refundAmount} credits were refunded.`,
          'credits'
        )
        if (session.tutorId) {
          sendNotification(
            session.tutorId,
            'Session Booking Cancelled',
            `${latestStudent.name} cancelled the upcoming "${session.topic}" session.`,
            'session'
          )
        }
        logActivity(
          latestStudent.id,
          `Cancelled "${session.topic}" (+${refundAmount} credits refunded)`,
          'info'
        )

        showToast({
          title: `Session Cancelled (+${refundAmount} Credits)`,
          message: `Booking cancelled and ${refundAmount} credits refunded to your balance.`,
          type: 'info',
        })

        return { success: true, refunded: refundAmount, newBalance: refundResult.newBalance }
      } finally {
        setTimeout(() => activeMutationsRef.current.delete(lockKey), 0)
      }
    },
    [currentStudent, recordTransaction, sendNotification, logActivity, showToast]
  )

  // 5. Rate a Completed Session (1-5 stars by learner)
  const rateSession = useCallback(
    (sessionId, stars) => {
      if (!currentStudent) {
        return { success: false, reason: 'not_logged_in' }
      }
      const numericStars = Number(stars)
      if (!Number.isInteger(numericStars) || numericStars < 1 || numericStars > 5) {
        return { success: false, reason: 'invalid_rating' }
      }

      const session = sessionsRef.current.find((s) => s.id === sessionId)
      if (!session) {
        return { success: false, reason: 'session_not_found' }
      }
      if (session.status !== 'completed') {
        return { success: false, reason: 'session_not_completed' }
      }
      if (session.learnerId !== currentStudent.id) {
        return { success: false, reason: 'not_the_learner' }
      }

      const previousRating = typeof session.rating === 'number' ? session.rating : null
      const updatedSessions = sessionsRef.current.map((s) =>
        s.id === sessionId ? { ...s, rating: numericStars } : s
      )
      sessionsRef.current = updatedSessions
      setSessions(updatedSessions)

      // Recalculate tutor average rating cleanly
      const updatedStudents = studentsRef.current.map((s) => {
        if (s.id !== session.tutorId) return s
        const currentAvg = Number(s.rating) || 5
        const currentCount = s.reviewsCount || 0
        if (previousRating === null) {
          const nextCount = currentCount + 1
          const nextAvg = (currentAvg * currentCount + numericStars) / nextCount
          return {
            ...s,
            rating: Number(nextAvg.toFixed(1)),
            reviewsCount: nextCount,
          }
        }
        const safeCount = Math.max(1, currentCount)
        const nextAvg = (currentAvg * safeCount - previousRating + numericStars) / safeCount
        return {
          ...s,
          rating: Number(Math.min(5, Math.max(1, nextAvg)).toFixed(1)),
        }
      })
      studentsRef.current = updatedStudents
      setStudents(updatedStudents)

      if (previousRating === null) {
        sendNotification(
          session.tutorId,
          'New Session Rating Received',
          `${currentStudent.name} rated your "${session.topic}" session ${numericStars} ★.`,
          'info'
        )
        logActivity(
          currentStudent.id,
          `Rated "${session.topic}" with ${session.tutorName} (${numericStars} ★)`,
          'info'
        )
      }

      showToast({
        title: 'Rating Saved',
        message: `You rated "${session.topic}" ${numericStars} ★.`,
        type: 'success',
      })

      return { success: true, rating: numericStars }
    },
    [currentStudent, sendNotification, logActivity, showToast]
  )

  // 6. Join Study Circle (FREE, no credits deducted)
  const joinStudyCircle = useCallback(
    (circleId) => {
      if (!currentStudent) {
        return { success: false, reason: 'not_logged_in' }
      }

      const lockKey = `circle-join:${circleId}:${currentStudent.id}`
      if (activeMutationsRef.current.has(lockKey)) {
        return { success: false, reason: 'already_processing' }
      }
      activeMutationsRef.current.add(lockKey)

      try {
        const latestCircles = studyCirclesRef.current
        const circle = latestCircles.find((c) => c.id === circleId)
        if (!circle) {
          return { success: false, reason: 'circle_not_found' }
        }

        if ((circle.members || []).includes(currentStudent.id)) {
          showToast({
            title: 'Already a Member',
            message: `You are already enrolled in "${circle.name}".`,
            type: 'info',
          })
          return { success: false, reason: 'already_joined' }
        }

        const avatarMap = new Map(studentsRef.current.map((s) => [s.id, s.avatar]))

        const updatedCircles = latestCircles.map((c) => {
          if (c.id !== circleId) return c
          const currentMembers = Array.isArray(c.members) ? c.members : []
          if (currentMembers.includes(currentStudent.id)) return c
          const nextMembers = [...currentMembers, currentStudent.id]
          const baseOthers =
            typeof c.baseOtherMembers === 'number'
              ? c.baseOtherMembers
              : Math.max(0, (c.memberCount || currentMembers.length) - currentMembers.length)
          return {
            ...c,
            members: nextMembers,
            baseOtherMembers: baseOthers,
            memberCount: baseOthers + nextMembers.length,
            memberAvatars: nextMembers.map((id) => avatarMap.get(id)).filter(Boolean),
          }
        })

        studyCirclesRef.current = updatedCircles
        setStudyCircles(updatedCircles)

        sendNotification(
          currentStudent.id,
          'Joined Study Circle',
          `You joined "${circle.name}". Joining circles is free!`,
          'circle'
        )
        logActivity(
          currentStudent.id,
          `Joined "${circle.name}" Study Circle`,
          'circle'
        )

        showToast({
          title: 'Circle Joined (Free)',
          message: `You are now a member of ${circle.name}.`,
          type: 'success',
        })

        return { success: true }
      } finally {
        setTimeout(() => activeMutationsRef.current.delete(lockKey), 0)
      }
    },
    [currentStudent, sendNotification, logActivity, showToast]
  )

  // 7. Leave Study Circle
  const leaveStudyCircle = useCallback(
    (circleId) => {
      if (!currentStudent) {
        return { success: false, reason: 'not_logged_in' }
      }

      const lockKey = `circle-leave:${circleId}:${currentStudent.id}`
      if (activeMutationsRef.current.has(lockKey)) {
        return { success: false, reason: 'already_processing' }
      }
      activeMutationsRef.current.add(lockKey)

      try {
        const latestCircles = studyCirclesRef.current
        const circle = latestCircles.find((item) => item.id === circleId)
        if (!circle) {
          return { success: false, reason: 'circle_not_found' }
        }

        if (!(circle.members || []).includes(currentStudent.id)) {
          return { success: false, reason: 'not_a_member' }
        }

        const avatarMap = new Map(studentsRef.current.map((s) => [s.id, s.avatar]))

        const updatedCircles = latestCircles.map((c) => {
          if (c.id !== circleId) return c
          const currentMembers = Array.isArray(c.members) ? c.members : []
          if (!currentMembers.includes(currentStudent.id)) return c
          const nextMembers = currentMembers.filter((m) => m !== currentStudent.id)
          const baseOthers =
            typeof c.baseOtherMembers === 'number'
              ? c.baseOtherMembers
              : Math.max(0, (c.memberCount || currentMembers.length) - currentMembers.length)
          return {
            ...c,
            members: nextMembers,
            baseOtherMembers: baseOthers,
            memberCount: baseOthers + nextMembers.length,
            memberAvatars: nextMembers.map((id) => avatarMap.get(id)).filter(Boolean),
          }
        })

        studyCirclesRef.current = updatedCircles
        setStudyCircles(updatedCircles)

        sendNotification(
          currentStudent.id,
          'Left Study Circle',
          `You left "${circle.name}". You can rejoin anytime for free.`,
          'circle'
        )
        logActivity(
          currentStudent.id,
          `Left "${circle.name}" Study Circle`,
          'info'
        )

        showToast({
          title: 'Left Study Circle',
          message: `You have left ${circle.name}.`,
          type: 'info',
        })

        return { success: true }
      } finally {
        setTimeout(() => activeMutationsRef.current.delete(lockKey), 0)
      }
    },
    [currentStudent, sendNotification, logActivity, showToast]
  )

  // 8. Start or Open a Conversation with another peer
  const startOrOpenConversation = useCallback(
    (partnerId) => {
      if (!currentStudent || !partnerId || partnerId === currentStudent.id) {
        return { success: false, reason: 'invalid_partner' }
      }
      const partner = studentsRef.current.find((s) => s.id === partnerId)
      if (!partner) {
        return { success: false, reason: 'partner_not_found' }
      }

      const existing = conversations.find(
        (c) =>
          (c.participantIds || []).includes(currentStudent.id) &&
          (c.participantIds || []).includes(partnerId)
      )
      if (existing) {
        return { success: true, conversation: existing }
      }

      const newConv = {
        id: `conv-${currentStudent.id}-${partnerId}`,
        participantIds: [currentStudent.id, partnerId],
        lastMessage: 'Start a conversation...',
        lastTimestamp: 'New',
        messages: [],
      }

      setConversations((prev) => [newConv, ...prev])
      return { success: true, conversation: newConv }
    },
    [currentStudent, conversations]
  )

  // 9. Send Chat Message
  const sendMessage = useCallback(
    (conversationId, text) => {
      if (!currentStudent) {
        return { success: false, reason: 'not_logged_in', message: 'Please log in first.' }
      }
      const trimmed = typeof text === 'string' ? text.trim() : ''
      if (!trimmed) {
        return { success: false, reason: 'empty_message', message: 'Message cannot be empty.' }
      }
      if (trimmed.length > 500) {
        return {
          success: false,
          reason: 'message_too_long',
          message: 'Message must be 500 characters or fewer.',
        }
      }

      const targetConv = conversations.find((c) => c.id === conversationId)
      if (!targetConv || !(targetConv.participantIds || []).includes(currentStudent.id)) {
        return { success: false, reason: 'conversation_not_found', message: 'Conversation unavailable.' }
      }

      const timeLabel = formatCurrentTime()
      const newMessage = {
        id: createId('msg'),
        senderId: currentStudent.id,
        text: trimmed,
        timestamp: timeLabel,
      }

      setConversations((prev) =>
        prev.map((conv) => {
          if (conv.id === conversationId) {
            return {
              ...conv,
              lastMessage: trimmed,
              lastTimestamp: timeLabel,
              messages: [...(conv.messages || []), newMessage],
            }
          }
          return conv
        })
      )

      return { success: true, message: newMessage }
    },
    [currentStudent, conversations]
  )

  // 10. Update Student Skills (Edit Profile)
  const updateStudentSkills = useCallback((studentId, { canTeach, wantsToLearn }) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id === studentId) {
          return {
            ...s,
            canTeach: Array.isArray(canTeach) ? canTeach : s.canTeach,
            wantsToLearn: Array.isArray(wantsToLearn) ? wantsToLearn : s.wantsToLearn,
          }
        }
        return s
      })
    )
    return { success: true }
  }, [])

  // 11. Update Student Rating
  const updateStudentRating = useCallback(
    (studentId, newRating) => {
      const numeric = Number(newRating)
      if (!Number.isFinite(numeric) || numeric < 1 || numeric > 5) {
        return { success: false, reason: 'invalid_rating' }
      }
      setStudents((prev) =>
        prev.map((s) => {
          if (s.id === studentId) {
            return {
              ...s,
              rating: Number(numeric.toFixed(1)),
            }
          }
          return s
        })
      )
      showToast({
        title: 'Rating Updated',
        message: `Star rating set to ${numeric.toFixed(1)} ★.`,
        type: 'success',
      })
      return { success: true }
    },
    [showToast]
  )

  // 12. Mark Single Notification As Read
  const markNotificationAsRead = useCallback((notificationId) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notificationId ? { ...n, unread: false } : n))
    )
  }, [])

  // 13. Reset Demo Data
  const resetDemoData = useCallback(() => {
    clearAllLearnloopStorage()
    const freshStudents = cloneDemoStudents()
    const freshSessions = createInitialSessions()
    const freshCircles = createInitialStudyCircles()
    const freshConversations = cloneInitialConversations()
    const freshNotifications = createInitialNotifications()
    const freshActivities = createInitialActivities()
    const freshTransactions = createInitialTransactions()

    studentsRef.current = freshStudents
    sessionsRef.current = freshSessions
    studyCirclesRef.current = freshCircles

    setStudents(freshStudents)
    setSessions(freshSessions)
    setStudyCircles(freshCircles)
    setConversations(freshConversations)
    setNotifications(freshNotifications)
    setActivities(freshActivities)
    setTransactions(freshTransactions)

    const preservedId =
      currentStudentId && freshStudents.some((s) => s.id === currentStudentId)
        ? currentStudentId
        : 'aanya'
    setCurrentStudentId(preservedId)
    try {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_STUDENT, preservedId)
    } catch {
      // ignore storage failure
    }

    showToast({
      title: 'Demo Data Reset',
      message: 'All balances, bookings, circles, and messages reset to initial defaults.',
      type: 'info',
    })
    return { success: true }
  }, [currentStudentId, showToast])

  // Student-specific filtered collections
  const studentSessions = useMemo(() => {
    if (!currentStudentId) return []
    return sessions.filter(
      (s) => s.tutorId === currentStudentId || s.learnerId === currentStudentId
    )
  }, [sessions, currentStudentId])

  const upcomingSessions = useMemo(() => {
    return studentSessions.filter(
      (s) => s.status === 'upcoming' && !isSessionInPast(s)
    )
  }, [studentSessions])

  const completedSessions = useMemo(() => {
    return studentSessions.filter((s) => s.status === 'completed')
  }, [studentSessions])

  const pastSessions = useMemo(() => {
    return studentSessions.filter(
      (s) =>
        s.status === 'completed' ||
        s.status === 'cancelled' ||
        (s.status === 'upcoming' && isSessionInPast(s))
    )
  }, [studentSessions])

  const studentStudyCircles = useMemo(() => {
    if (!currentStudentId) return []
    return studyCircles.filter((c) => (c.members || []).includes(currentStudentId))
  }, [studyCircles, currentStudentId])

  const studentNotifications = useMemo(() => {
    if (!currentStudentId) return []
    return notifications.filter(
      (n) => n.studentId === currentStudentId || !n.studentId
    )
  }, [notifications, currentStudentId])

  const studentActivities = useMemo(() => {
    if (!currentStudentId) return []
    return activities.filter((a) => a.studentId === currentStudentId)
  }, [activities, currentStudentId])

  const studentTransactions = useMemo(() => {
    if (!currentStudentId) return []
    return transactions.filter((t) => t.studentId === currentStudentId)
  }, [transactions, currentStudentId])

  const studentConversations = useMemo(() => {
    if (!currentStudentId) return []
    return conversations.filter((c) =>
      (c.participantIds || []).includes(currentStudentId)
    )
  }, [conversations, currentStudentId])

  return (
    <AppContext.Provider
      value={{
        // Core state
        students,
        currentStudent,
        currentStudentId,
        isAuthenticated: !!currentStudent,
        sessions,
        studyCircles,
        conversations,
        notifications,
        activities,
        transactions,

        // Student-specific derived state
        studentSessions,
        upcomingSessions,
        completedSessions,
        pastSessions,
        studentStudyCircles,
        studentNotifications,
        studentActivities,
        studentTransactions,
        studentConversations,

        // Auth
        loginAs,
        logout,

        // Notifications & Toasts
        toasts,
        showToast,
        removeToast,
        markAllNotificationsAsRead,
        markNotificationAsRead,

        // Actions
        getSlotAvailability,
        joinLearningSession,
        bookNewSession,
        completeTeachingSession,
        cancelSession,
        rateSession,
        joinStudyCircle,
        leaveStudyCircle,
        startOrOpenConversation,
        sendMessage,
        updateStudentSkills,
        updateStudentRating,
        resetDemoData,
        sendNotification,
        logActivity,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useApp() {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error('useApp must be used within an AppProvider')
  }
  return context
}
