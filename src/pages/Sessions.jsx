import { useState, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import {
  STANDARD_TIME_SLOTS,
  formatDisplayDate,
  getRelativeDateISO,
  getTodayISO,
  getWeekDays,
  isDateTimeInPast,
  isSessionInPast,
  normalizeToISODate,
} from '../utils/dates'
import SessionCard from '../components/SessionCard'
import Modal from '../components/Modal'
import {
  Calendar as CalendarIcon,
  Coins,
  Plus,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  X
} from 'lucide-react'

export default function Sessions() {
  const {
    sessions,
    students,
    currentStudent,
    studentStudyCircles,
    joinLearningSession,
    completeTeachingSession,
    cancelSession,
    bookNewSession,
    rateSession,
    getSlotAvailability,
  } = useApp()

  const [searchParams, setSearchParams] = useSearchParams()
  const tabParam = searchParams.get('tab')
  const validTabParam =
    tabParam && ['upcoming', 'available', 'hosting', 'completed', 'all'].includes(tabParam)
      ? tabParam
      : null
  const [localTab, setLocalTab] = useState('upcoming') // 'upcoming' | 'available' | 'hosting' | 'completed' | 'all'
  const activeTab = validTabParam || localTab

  const [showBookModal, setShowBookModal] = useState(false)
  const [showInsufficientCreditsModal, setShowInsufficientCreditsModal] = useState(false)

  // Booking Form State
  const otherStudents = useMemo(
    () => students.filter((s) => s.id !== currentStudent?.id),
    [students, currentStudent]
  )
  const [selectedTutorId, setSelectedTutorId] = useState(() => otherStudents[0]?.id || '')
  const selectedTutor = useMemo(
    () => otherStudents.find((s) => s.id === selectedTutorId) || otherStudents[0] || null,
    [otherStudents, selectedTutorId]
  )
  const [rawSelectedSkill, setSelectedSkill] = useState(selectedTutor?.canTeach?.[0] || 'Python')
  const selectedSkill =
    selectedTutor && (selectedTutor.canTeach || []).includes(rawSelectedSkill)
      ? rawSelectedSkill
      : selectedTutor?.canTeach?.[0] || 'Peer Mentorship'
  const [selectedDate, setSelectedDate] = useState(() => getRelativeDateISO(1))
  const [selectedTime, setSelectedTime] = useState('04:00 PM - 05:00 PM')
  const [sessionTopic, setSessionTopic] = useState('')
  const [bookingError, setBookingError] = useState('')

  // Real interactive weekly calendar
  const [weekOffset, setWeekOffset] = useState(0)
  const [selectedCalendarISO, setSelectedCalendarISO] = useState(null)

  const todayISO = getTodayISO()

  const { days: calendarDays, monthLabel } = useMemo(() => {
    const { days, monthLabel: label } = getWeekDays(weekOffset)
    const activeDates = new Set()

    sessions.forEach((s) => {
      if (s.status === 'cancelled') return
      const isMine =
        currentStudent &&
        (s.tutorId === currentStudent.id || s.learnerId === currentStudent.id)
      const isOpen = s.status === 'available' && !s.learnerId && !isSessionInPast(s)
      if (isMine || isOpen) {
        activeDates.add(normalizeToISODate(s.date))
      }
    })

    studentStudyCircles.forEach((c) => {
      if (c.nextSession?.dateISO) {
        activeDates.add(normalizeToISODate(c.nextSession.dateISO))
      }
    })

    return {
      monthLabel: label,
      days: days.map((d) => ({
        ...d,
        hasSessions: activeDates.has(d.iso),
      })),
    }
  }, [weekOffset, sessions, currentStudent, studentStudyCircles])

  const weekLabel =
    weekOffset === 0
      ? 'This Week'
      : weekOffset === 1
      ? 'Next Week'
      : weekOffset === -1
      ? 'Last Week'
      : weekOffset > 1
      ? `+${weekOffset} Weeks`
      : `${weekOffset} Weeks`

  // Tab counts
  const upcomingCount = useMemo(() => {
    if (!currentStudent) return 0
    return sessions.filter(
      (s) =>
        s.status === 'upcoming' &&
        !isSessionInPast(s) &&
        (s.tutorId === currentStudent.id || s.learnerId === currentStudent.id)
    ).length
  }, [sessions, currentStudent])

  const availableCount = useMemo(() => {
    if (!currentStudent) return 0
    return sessions.filter(
      (s) =>
        s.status === 'available' &&
        !s.learnerId &&
        s.tutorId !== currentStudent.id &&
        !isSessionInPast(s)
    ).length
  }, [sessions, currentStudent])

  // Filtered Sessions
  const filteredSessions = useMemo(() => {
    if (!currentStudent) return []

    let list
    switch (activeTab) {
      case 'upcoming':
        list = sessions.filter(
          (s) =>
            s.status === 'upcoming' &&
            !isSessionInPast(s) &&
            (s.tutorId === currentStudent.id || s.learnerId === currentStudent.id)
        )
        break
      case 'available':
        list = sessions.filter(
          (s) =>
            s.status === 'available' &&
            !s.learnerId &&
            s.tutorId !== currentStudent.id &&
            !isSessionInPast(s)
        )
        break
      case 'hosting':
        list = sessions.filter((s) => s.tutorId === currentStudent.id)
        break
      case 'completed':
        list = sessions.filter(
          (s) =>
            (s.tutorId === currentStudent.id || s.learnerId === currentStudent.id) &&
            (s.status === 'completed' ||
              s.status === 'cancelled' ||
              (s.status === 'upcoming' && isSessionInPast(s)))
        )
        break
      case 'all':
      default:
        list = sessions.filter(
          (s) =>
            s.tutorId === currentStudent.id ||
            s.learnerId === currentStudent.id ||
            (s.status === 'available' && !isSessionInPast(s))
        )
        break
    }

    if (selectedCalendarISO) {
      list = list.filter((s) => normalizeToISODate(s.date) === selectedCalendarISO)
    }

    return list
  }, [sessions, currentStudent, activeTab, selectedCalendarISO])

  // Handlers
  const handleTabChange = (tab) => {
    setLocalTab(tab)
    if (searchParams.get('tab')) {
      setSearchParams({}, { replace: true })
    }
  }

  const handleJoin = (session) => {
    if (!currentStudent) return
    if (currentStudent.credits < 10) {
      setShowInsufficientCreditsModal(true)
      return
    }
    const res = joinLearningSession(session.id)
    if (!res.success && res.reason === 'insufficient_credits') {
      setShowInsufficientCreditsModal(true)
    }
  }

  const handleComplete = (session) => {
    completeTeachingSession(session.id)
  }

  const handleCancel = (session) => {
    cancelSession(session.id)
  }

  const handleRate = (session, stars) => {
    rateSession(session.id, stars)
  }

  const handleOpenBooking = () => {
    if (!currentStudent) return
    if (currentStudent.credits < 10) {
      setShowInsufficientCreditsModal(true)
      return
    }
    const defaultDate =
      selectedCalendarISO && selectedCalendarISO >= todayISO
        ? selectedCalendarISO
        : getRelativeDateISO(1)
    setSelectedDate(defaultDate)
    if (selectedTutor) {
      setSelectedSkill(selectedTutor.canTeach?.[0] || 'Peer Mentorship')
      const openSlot =
        STANDARD_TIME_SLOTS.find(
          (slot) => getSlotAvailability(selectedTutor.id, defaultDate, slot).available
        ) || STANDARD_TIME_SLOTS[0]
      setSelectedTime(openSlot)
    }
    setBookingError('')
    setShowBookModal(true)
  }

  const handleCreateBooking = () => {
    if (!selectedTutor || !currentStudent) return
    setBookingError('')

    const res = bookNewSession({
      tutorId: selectedTutor.id,
      skill: selectedSkill,
      date: selectedDate,
      time: selectedTime,
      topic: sessionTopic.trim() || `${selectedSkill} Mentorship Session`,
    })

    if (res.success) {
      setShowBookModal(false)
      setSessionTopic('')
      setSelectedCalendarISO(null)
      handleTabChange('upcoming')
    } else if (res.reason === 'insufficient_credits') {
      setShowBookModal(false)
      setShowInsufficientCreditsModal(true)
    } else {
      setBookingError(res.message || 'Unable to book this session. Please check the date and time.')
    }
  }

  const modalSlotAvailability = selectedTutor
    ? getSlotAvailability(selectedTutor.id, selectedDate, selectedTime)
    : { available: true, reason: null }
  const isModalDateTimePast = selectedDate
    ? isDateTimeInPast(selectedDate, selectedTime, new Date(), false)
    : false

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-semibold mb-2">
            <CalendarIcon className="w-3.5 h-3.5 text-indigo-400" />
            <span>Interactive Peer Calendar</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Sessions &amp; Schedule
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            Book 1-on-1 peer sessions (-10 credits), host teaching sessions (+20 credits), and manage your weekly calendar.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleOpenBooking}
            className="px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 shadow-md shadow-violet-500/20 flex items-center gap-2 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Book New Session</span>
          </button>
        </div>
      </div>

      {/* Interactive Calendar Strip */}
      <div className="p-4 sm:p-5 rounded-3xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-md">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <CalendarIcon className="w-4 h-4 text-violet-400" />
            <h3 className="text-sm font-bold text-white">{monthLabel} Schedule</h3>
            {selectedCalendarISO && (
              <button
                type="button"
                onClick={() => setSelectedCalendarISO(null)}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-violet-500/20 text-violet-300 border border-violet-500/30 text-[11px] font-semibold hover:bg-violet-500/30 transition-colors"
              >
                <span>Filtered: {formatDisplayDate(selectedCalendarISO)}</span>
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setWeekOffset((w) => w - 1)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              aria-label="Previous week"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setWeekOffset(0)}
              className="text-xs font-medium text-slate-300 hover:text-white px-2 py-1 rounded-lg hover:bg-slate-800 transition-colors"
            >
              {weekLabel}
            </button>
            <button
              type="button"
              onClick={() => setWeekOffset((w) => w + 1)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              aria-label="Next week"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-2">
          {calendarDays.map((item) => {
            const isSelected = selectedCalendarISO === item.iso
            return (
              <button
                key={item.iso}
                type="button"
                onClick={() =>
                  setSelectedCalendarISO((prev) => (prev === item.iso ? null : item.iso))
                }
                className={`p-3 rounded-2xl flex flex-col items-center justify-center transition-all relative ${
                  isSelected
                    ? 'bg-gradient-to-b from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-500/20 ring-1 ring-violet-400'
                    : item.isToday
                    ? 'bg-slate-900 border border-violet-500/50 text-slate-200 hover:border-violet-400'
                    : 'bg-slate-950/60 border border-slate-800/70 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                }`}
              >
                <span className="text-[10px] font-semibold uppercase">{item.day}</span>
                <span className="text-sm font-black text-white my-0.5">
                  {item.dayNumber}
                </span>
                <span className="text-[9px] text-slate-400/90 leading-none mb-1">
                  {item.isToday ? 'Today' : item.monthShort}
                </span>
                {item.hasSessions && (
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isSelected ? 'bg-white' : 'bg-violet-400'
                    }`}
                  />
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex items-center gap-2 border-b border-slate-800/80 pb-2 overflow-x-auto text-xs">
        <button
          type="button"
          onClick={() => handleTabChange('upcoming')}
          className={`px-4 py-2 rounded-xl font-bold transition-colors whitespace-nowrap ${
            activeTab === 'upcoming'
              ? 'bg-violet-600 text-white'
              : 'text-slate-400 hover:text-white bg-slate-900/40 hover:bg-slate-800'
          }`}
        >
          My Upcoming ({upcomingCount})
        </button>

        <button
          type="button"
          onClick={() => handleTabChange('available')}
          className={`px-4 py-2 rounded-xl font-bold transition-colors whitespace-nowrap ${
            activeTab === 'available'
              ? 'bg-violet-600 text-white'
              : 'text-slate-400 hover:text-white bg-slate-900/40 hover:bg-slate-800'
          }`}
        >
          Available to Join ({availableCount})
        </button>

        <button
          type="button"
          onClick={() => handleTabChange('hosting')}
          className={`px-4 py-2 rounded-xl font-bold transition-colors whitespace-nowrap ${
            activeTab === 'hosting'
              ? 'bg-violet-600 text-white'
              : 'text-slate-400 hover:text-white bg-slate-900/40 hover:bg-slate-800'
          }`}
        >
          My Teaching Slots (+20 cr)
        </button>

        <button
          type="button"
          onClick={() => handleTabChange('completed')}
          className={`px-4 py-2 rounded-xl font-bold transition-colors whitespace-nowrap ${
            activeTab === 'completed'
              ? 'bg-violet-600 text-white'
              : 'text-slate-400 hover:text-white bg-slate-900/40 hover:bg-slate-800'
          }`}
        >
          Session History
        </button>

        <button
          type="button"
          onClick={() => handleTabChange('all')}
          className={`px-4 py-2 rounded-xl font-bold transition-colors whitespace-nowrap ${
            activeTab === 'all'
              ? 'bg-violet-600 text-white'
              : 'text-slate-400 hover:text-white bg-slate-900/40 hover:bg-slate-800'
          }`}
        >
          All Directory
        </button>
      </div>

      {/* Sessions Grid */}
      <div>
        {filteredSessions.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredSessions.map((session) => (
              <SessionCard
                key={session.id}
                session={session}
                currentStudentId={currentStudent?.id}
                onJoin={handleJoin}
                onComplete={handleComplete}
                onCancel={handleCancel}
                onRate={handleRate}
                compact={false}
              />
            ))}
          </div>
        ) : (
          <div className="p-12 text-center rounded-2xl bg-slate-900/40 border border-slate-800 my-6">
            <CalendarIcon className="w-10 h-10 text-slate-600 mx-auto mb-3" />
            <h4 className="text-base font-bold text-white mb-1">
              {selectedCalendarISO
                ? `No sessions on ${formatDisplayDate(selectedCalendarISO)}`
                : 'No sessions in this view'}
            </h4>
            <p className="text-xs text-slate-400 max-w-sm mx-auto mb-4">
              {selectedCalendarISO
                ? 'Clear the date filter to view all sessions, or schedule a new session for this date.'
                : 'Explore available learning slots to join or schedule a new 1-on-1 mentorship session with a peer.'}
            </p>
            <div className="flex items-center justify-center gap-2">
              {selectedCalendarISO && (
                <button
                  type="button"
                  onClick={() => setSelectedCalendarISO(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 transition-colors"
                >
                  Clear Date Filter
                </button>
              )}
              <button
                type="button"
                onClick={handleOpenBooking}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-violet-600 hover:bg-violet-500 transition-colors"
              >
                Book a Session Now
              </button>
            </div>
          </div>
        )}
      </div>

      {/* BOOKING MODAL */}
      {showBookModal && (
        <Modal
          isOpen={showBookModal}
          onClose={() => setShowBookModal(false)}
          title="Schedule 1-on-1 Peer Session"
          subtitle="Fixed exchange rate: 10 credits deducted from your balance"
          icon={CalendarIcon}
          iconColor="violet"
          footer={
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center gap-1.5 text-xs">
                <Coins className="w-4 h-4 text-violet-400" />
                <span className="font-semibold text-white">Cost: 10 Credits</span>
                <span className="text-slate-400">({currentStudent?.credits || 0} available)</span>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowBookModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleCreateBooking}
                  disabled={!modalSlotAvailability.available || isModalDateTimePast}
                  className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-violet-500/20 transition-all"
                >
                  Confirm &amp; Deduct 10 Credits
                </button>
              </div>
            </div>
          }
        >
          <div className="space-y-4 text-xs">
            {/* Choose Tutor */}
            <div>
              <label className="block text-slate-300 font-semibold mb-1.5">
                Choose Tutor / Peer:
              </label>
              <div className="grid grid-cols-2 gap-2">
                {otherStudents.map((tutor) => (
                  <button
                    key={tutor.id}
                    type="button"
                    onClick={() => {
                      setSelectedTutorId(tutor.id)
                      setSelectedSkill(tutor.canTeach?.[0] || 'Peer Mentorship')
                      setBookingError('')
                    }}
                    className={`p-2.5 rounded-xl border flex items-center gap-2.5 text-left transition-all ${
                      selectedTutor?.id === tutor.id
                        ? 'bg-violet-600/20 border-violet-500 text-white ring-1 ring-violet-500'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <img
                      src={tutor.avatar}
                      alt={tutor.name}
                      className="w-8 h-8 rounded-lg object-cover"
                    />
                    <div className="min-w-0">
                      <span className="font-bold text-xs block truncate">{tutor.name}</span>
                      <span className="text-[10px] text-slate-400 truncate block">
                        {tutor.canTeach?.[0]}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Choose Skill */}
            {selectedTutor && (
              <div>
                <label className="block text-slate-300 font-semibold mb-1.5">
                  Select Topic to Learn from {selectedTutor.name}:
                </label>
                <div className="flex flex-wrap gap-2">
                  {(selectedTutor.canTeach || []).map((skill) => (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => {
                        setSelectedSkill(skill)
                        setBookingError('')
                      }}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-medium transition-all ${
                        selectedSkill === skill
                          ? 'bg-violet-600 text-white border-violet-500 shadow-sm'
                          : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      {skill}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Session Custom Topic */}
            <div>
              <label className="block text-slate-300 font-semibold mb-1.5">
                Topic Title:
              </label>
              <input
                type="text"
                value={sessionTopic}
                onChange={(e) => {
                  setSessionTopic(e.target.value)
                  setBookingError('')
                }}
                maxLength={120}
                placeholder={`e.g. ${selectedSkill} Advanced Questions & Code Review`}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-violet-500"
              />
            </div>

            {/* Date & Time Selection */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-300 font-semibold mb-1.5">
                  Date:
                </label>
                <input
                  type="date"
                  min={todayISO}
                  value={selectedDate}
                  onChange={(e) => {
                    setSelectedDate(e.target.value)
                    setBookingError('')
                  }}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-violet-500 [color-scheme:dark]"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1.5">
                  Time Slot:
                </label>
                <select
                  value={selectedTime}
                  onChange={(e) => {
                    setSelectedTime(e.target.value)
                    setBookingError('')
                  }}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-violet-500"
                >
                  {STANDARD_TIME_SLOTS.map((slot) => {
                    const avail = selectedTutor
                      ? getSlotAvailability(selectedTutor.id, selectedDate, slot)
                      : { available: true, reason: null }
                    const past = isDateTimeInPast(selectedDate, slot, new Date(), false)
                    const label = past
                      ? `${slot} (Past)`
                      : !avail.available
                      ? `${slot} (${avail.reason})`
                      : slot
                    return (
                      <option key={slot} value={slot}>
                        {label}
                      </option>
                    )
                  })}
                </select>
              </div>
            </div>

            {/* Inline Availability / Validation Warning */}
            {(bookingError || !modalSlotAvailability.available || isModalDateTimePast) && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-[11px] flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                <span>
                  {bookingError ||
                    (isModalDateTimePast
                      ? 'This date and time have already passed. Please choose an upcoming slot.'
                      : `${modalSlotAvailability.reason}. Please pick a different date or time.`)}
                </span>
              </div>
            )}
          </div>
        </Modal>
      )}

      {/* INSUFFICIENT CREDITS MODAL */}
      {showInsufficientCreditsModal && (
        <Modal
          isOpen={showInsufficientCreditsModal}
          onClose={() => setShowInsufficientCreditsModal(false)}
          title="Not enough learning credits!"
          subtitle="Teach more, earn more credits!"
          icon={AlertTriangle}
          iconColor="rose"
          footer={
            <div className="flex items-center justify-end gap-2 w-full">
              <button
                type="button"
                onClick={() => setShowInsufficientCreditsModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 transition-colors"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowInsufficientCreditsModal(false)
                  handleTabChange('hosting')
                }}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 transition-colors"
              >
                View My Teaching Slots
              </button>
            </div>
          }
        >
          <div className="space-y-3 text-xs leading-relaxed">
            <p className="text-slate-300">
              You need at least <strong>10 learning credits</strong> to join or book a learning session. Your current balance is <strong>{currentStudent?.credits || 0} credits</strong>.
            </p>
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-300">
              <span className="font-bold text-emerald-400 block mb-1">Earn Credits by Teaching:</span>
              <span>Host a teaching session for other students in your skills ({currentStudent?.canTeach?.join(', ')}) to earn <strong>+20 credits</strong> per completed session!</span>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
