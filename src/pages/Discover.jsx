import { useState, useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import {
  getRecommendedTutors,
  searchStudents,
  filterStudentsBySkill,
  getAllUniqueSkills
} from '../utils/matching'
import {
  STANDARD_TIME_SLOTS,
  getTodayISO,
  getRelativeDateISO,
  isDateTimeInPast
} from '../utils/dates'
import StudentCard from '../components/StudentCard'
import Modal from '../components/Modal'
import {
  Compass,
  Search,
  Sparkles,
  Calendar,
  Coins,
  CheckCircle2,
  BookOpen,
  User,
  AlertTriangle,
  ArrowRight,
  MessageSquare
} from 'lucide-react'

export default function Discover() {
  const {
    students,
    currentStudent,
    bookNewSession,
    getSlotAvailability,
    startOrOpenConversation,
  } = useApp()

  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const searchQuery = searchParams.get('q') || ''
  const [selectedSkill, setSelectedSkill] = useState('All')
  const [activeTab, setActiveTab] = useState('all') // 'all' | 'teach' | 'learn' | 'recommended'

  // Booking Modal State
  const [bookingTutor, setBookingTutor] = useState(null)
  const [bookingSkill, setBookingSkill] = useState('')
  const [bookingDate, setBookingDate] = useState(() => getRelativeDateISO(1))
  const [bookingTime, setBookingTime] = useState('04:00 PM - 05:00 PM')
  const [bookingTopic, setBookingTopic] = useState('')
  const [bookingError, setBookingError] = useState('')

  // View Profile Modal State
  const [viewingStudent, setViewingStudent] = useState(null)

  // Insufficient Credits Modal State
  const [showInsufficientCreditsModal, setShowInsufficientCreditsModal] = useState(false)

  const todayISO = getTodayISO()

  const allSkills = useMemo(() => {
    return ['All', ...getAllUniqueSkills(students)]
  }, [students])

  const recommendedTutors = useMemo(() => {
    return getRecommendedTutors(currentStudent, students)
  }, [currentStudent, students])

  // Filtered students calculation
  const filteredStudents = useMemo(() => {
    let result = students.filter((s) => s.id !== currentStudent?.id)

    if (activeTab === 'recommended') {
      result = recommendedTutors
    }

    if (searchQuery) {
      result = searchStudents(result, searchQuery)
    }

    if (selectedSkill && selectedSkill !== 'All') {
      const mode = activeTab === 'teach' ? 'teach' : activeTab === 'learn' ? 'learn' : 'all'
      result = filterStudentsBySkill(result, selectedSkill, mode)
    }

    return result
  }, [students, currentStudent, activeTab, searchQuery, selectedSkill, recommendedTutors])

  // Open booking modal with fresh dynamic defaults
  const handleOpenBookModal = (tutor) => {
    if (!currentStudent) return
    if (currentStudent.credits < 10) {
      setShowInsufficientCreditsModal(true)
      return
    }

    const defaultDate = getRelativeDateISO(1)
    const defaultSlot =
      STANDARD_TIME_SLOTS.find(
        (slot) => getSlotAvailability(tutor.id, defaultDate, slot).available
      ) || STANDARD_TIME_SLOTS[0]

    setBookingTutor(tutor)
    setBookingSkill(tutor.canTeach?.[0] || 'Peer Mentorship')
    setBookingTopic(`${tutor.canTeach?.[0] || 'Skill'} Mentorship Session`)
    setBookingDate(defaultDate)
    setBookingTime(defaultSlot)
    setBookingError('')
  }

  // Confirm booking
  const handleConfirmBooking = () => {
    if (!bookingTutor || !currentStudent) return
    setBookingError('')

    const res = bookNewSession({
      tutorId: bookingTutor.id,
      skill: bookingSkill,
      date: bookingDate,
      time: bookingTime,
      topic: bookingTopic.trim() || `${bookingSkill} 1-on-1 Session`,
    })

    if (res.success) {
      setBookingTutor(null)
    } else if (res.reason === 'insufficient_credits') {
      setBookingTutor(null)
      setShowInsufficientCreditsModal(true)
    } else {
      setBookingError(res.message || 'Unable to book this session. Please check the date and time.')
    }
  }

  const handleMessagePeer = (peer) => {
    const res = startOrOpenConversation(peer.id)
    if (res.success && res.conversation) {
      setViewingStudent(null)
      navigate(`/messages?conv=${encodeURIComponent(res.conversation.id)}`)
    }
  }

  const slotAvailability = bookingTutor
    ? getSlotAvailability(bookingTutor.id, bookingDate, bookingTime)
    : { available: true, reason: null }

  const isSelectedDateTimePast = bookingDate
    ? isDateTimeInPast(bookingDate, bookingTime, new Date(), false)
    : false

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-300 text-xs font-semibold mb-2">
            <Compass className="w-3.5 h-3.5 text-violet-400" />
            <span>Peer Skill Directory</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Discover Peers &amp; Skills
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            Browse other students across departments. Trade your knowledge for new skills using learning credits.
          </p>
        </div>

        <div className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-slate-900/80 border border-slate-800 text-xs text-slate-300 self-start md:self-auto">
          <Coins className="w-4 h-4 text-violet-400" />
          <span>Your Balance: <strong className="text-white">{currentStudent?.credits || 0} Credits</strong></span>
        </div>
      </div>

      {/* Recommended for You Banner */}
      {recommendedTutors.length > 0 && activeTab !== 'recommended' && (
        <div className="p-5 rounded-2xl bg-gradient-to-r from-violet-950/40 via-slate-900/60 to-indigo-950/40 border border-violet-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4 backdrop-blur-md">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400 shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">
                Matched with your learning goals
              </h3>
              <p className="text-xs text-slate-400">
                Found {recommendedTutors.length} peers teaching skills you want to learn ({currentStudent?.wantsToLearn?.join(', ')}).
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('recommended')}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-violet-600 hover:bg-violet-500 transition-colors flex items-center gap-1.5 self-start sm:self-auto"
          >
            <span>View Matches</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Search and Filters Controls */}
      <div className="space-y-4">
        <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
          {/* Search Box */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                const next = e.target.value
                setSearchParams(next ? { q: next } : {}, { replace: true })
              }}
              placeholder="Search by student name, bio, or skill..."
              className="w-full pl-10 pr-14 py-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-xs sm:text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchParams({}, { replace: true })}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-500 hover:text-slate-300"
              >
                Clear
              </button>
            )}
          </div>

          {/* Persona Tabs */}
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-900 border border-slate-800 text-xs overflow-x-auto">
            <button
              type="button"
              onClick={() => setActiveTab('all')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors whitespace-nowrap ${
                activeTab === 'all'
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              All Peers
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('recommended')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors whitespace-nowrap flex items-center gap-1.5 ${
                activeTab === 'recommended'
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Sparkles className="w-3 h-3 text-violet-300" />
              <span>Recommended ({recommendedTutors.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('teach')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors whitespace-nowrap ${
                activeTab === 'teach'
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Can Teach
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('learn')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors whitespace-nowrap ${
                activeTab === 'learn'
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Want to Learn
            </button>
          </div>
        </div>

        {/* Skill Filter Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
          <span className="text-[11px] font-semibold uppercase text-slate-500 mr-1 shrink-0">
            Skill Filter:
          </span>
          {allSkills.map((skill) => (
            <button
              key={skill}
              type="button"
              onClick={() => setSelectedSkill(skill)}
              className={`px-3 py-1 rounded-lg font-medium transition-colors shrink-0 ${
                selectedSkill === skill
                  ? 'bg-slate-200 text-slate-900 font-bold'
                  : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
              }`}
            >
              {skill}
            </button>
          ))}
        </div>
      </div>

      {/* Results Count & Grid */}
      <div>
        <div className="flex items-center justify-between mb-4 text-xs text-slate-400">
          <span>
            Showing <strong className="text-white">{filteredStudents.length}</strong> peers
            {selectedSkill !== 'All' && <span> for &ldquo;{selectedSkill}&rdquo;</span>}
          </span>
          <span>10 credits to book any session</span>
        </div>

        {filteredStudents.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredStudents.map((student) => (
              <StudentCard
                key={student.id}
                student={student}
                variant="discover"
                highlightSkill={selectedSkill !== 'All' ? selectedSkill : ''}
                onSelect={(s) => setViewingStudent(s)}
                onBook={(s) => handleOpenBookModal(s)}
              />
            ))}
          </div>
        ) : (
          <div className="p-12 text-center rounded-2xl bg-slate-900/40 border border-slate-800 my-6">
            <Compass className="w-10 h-10 text-slate-600 mx-auto mb-3" />
            <h4 className="text-base font-bold text-white mb-1">No matching peers found</h4>
            <p className="text-xs text-slate-400 max-w-sm mx-auto mb-4">
              Try adjusting your search keywords or reset the skill category filter to explore all students.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedSkill('All')
                setActiveTab('all')
                setSearchParams({}, { replace: true })
              }}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-slate-800 hover:bg-slate-700 transition-colors"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>

      {/* BOOKING MODAL */}
      {bookingTutor && (
        <Modal
          isOpen={!!bookingTutor}
          onClose={() => setBookingTutor(null)}
          title={`Book 1-on-1 Session with ${bookingTutor.name}`}
          subtitle={`Tutor: ${bookingTutor.year} • ★ ${bookingTutor.rating} Rating`}
          icon={Calendar}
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
                  onClick={() => setBookingTutor(null)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmBooking}
                  disabled={!slotAvailability.available || isSelectedDateTimePast}
                  className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-violet-500/20 transition-all"
                >
                  Confirm &amp; Deduct 10 Credits
                </button>
              </div>
            </div>
          }
        >
          <div className="space-y-4 text-xs">
            {/* Tutor Header Info */}
            <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 flex items-center gap-3">
              <img
                src={bookingTutor.avatar}
                alt={bookingTutor.name}
                className="w-12 h-12 rounded-xl object-cover ring-1 ring-violet-500/40 shrink-0"
              />
              <div>
                <h4 className="text-sm font-bold text-white">{bookingTutor.name}</h4>
                <p className="text-slate-400 text-[11px]">{bookingTutor.bio}</p>
              </div>
            </div>

            {/* Select Skill to Learn */}
            <div>
              <label className="block text-slate-300 font-semibold mb-1.5">
                Select Skill to Learn from {bookingTutor.name}:
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {(bookingTutor.canTeach || []).map((skill) => (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => {
                      setBookingSkill(skill)
                      setBookingTopic(`${skill} Mentorship Session`)
                      setBookingError('')
                    }}
                    className={`p-2.5 rounded-xl border text-left font-medium transition-all ${
                      bookingSkill === skill
                        ? 'bg-violet-600/20 border-violet-500 text-white ring-1 ring-violet-500'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    {skill}
                  </button>
                ))}
              </div>
            </div>

            {/* Topic / Focus Note */}
            <div>
              <label className="block text-slate-300 font-semibold mb-1.5">
                Session Focus / Topic:
              </label>
              <input
                type="text"
                value={bookingTopic}
                onChange={(e) => {
                  setBookingTopic(e.target.value)
                  setBookingError('')
                }}
                maxLength={120}
                placeholder="e.g. Binary Search Trees, SQL Join indexing..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-violet-500"
              />
            </div>

            {/* Date and Time Selection */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-300 font-semibold mb-1.5">
                  Session Date:
                </label>
                <input
                  type="date"
                  min={todayISO}
                  value={bookingDate}
                  onChange={(e) => {
                    setBookingDate(e.target.value)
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
                  value={bookingTime}
                  onChange={(e) => {
                    setBookingTime(e.target.value)
                    setBookingError('')
                  }}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 focus:outline-none focus:border-violet-500"
                >
                  {STANDARD_TIME_SLOTS.map((slot) => {
                    const avail = getSlotAvailability(bookingTutor.id, bookingDate, slot)
                    const past = isDateTimeInPast(bookingDate, slot, new Date(), false)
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
            {(bookingError || !slotAvailability.available || isSelectedDateTimePast) && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-[11px] flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                <span>
                  {bookingError ||
                    (isSelectedDateTimePast
                      ? 'This date and time have already passed. Please choose an upcoming slot.'
                      : `${slotAvailability.reason}. Please pick a different date or time.`)}
                </span>
              </div>
            )}

            {/* Credit deduction explanation note */}
            <div className="p-3 rounded-xl bg-violet-500/10 border border-violet-500/20 text-violet-300 text-[11px] leading-relaxed">
              Upon confirmation, 10 learning credits will be deducted from your wallet balance. Cancelling an upcoming booking from the Sessions tab refunds all 10 credits.
            </div>
          </div>
        </Modal>
      )}

      {/* VIEW PROFILE MODAL */}
      {viewingStudent && (
        <Modal
          isOpen={!!viewingStudent}
          onClose={() => setViewingStudent(null)}
          title={viewingStudent.name}
          subtitle={`${viewingStudent.year} • ★ ${viewingStudent.rating} Rating (${viewingStudent.reviewsCount || 10} reviews)`}
          icon={User}
          iconColor="violet"
          footer={
            <div className="flex items-center justify-between w-full flex-wrap gap-2">
              <span className="text-xs text-slate-400">
                {viewingStudent.credits} Credits Balance
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleMessagePeer(viewingStudent)}
                  className="px-3.5 py-2 rounded-xl text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 transition-colors flex items-center gap-1.5"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-pink-400" />
                  <span>Message</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const s = viewingStudent
                    setViewingStudent(null)
                    handleOpenBookModal(s)
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 transition-all flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Book Session (-10 cr)</span>
                </button>
              </div>
            </div>
          }
        >
          <div className="space-y-4 text-xs">
            <div className="flex items-center gap-4">
              <img
                src={viewingStudent.avatar}
                alt={viewingStudent.name}
                className="w-16 h-16 rounded-2xl object-cover ring-2 ring-violet-500/40 shadow-lg"
              />
              <div>
                <h4 className="text-sm font-bold text-white">{viewingStudent.name}</h4>
                <p className="text-slate-400 text-xs mt-0.5">{viewingStudent.bio}</p>
              </div>
            </div>

            <div>
              <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider block mb-1.5 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Can Teach (+20 Credits/session):
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(viewingStudent.canTeach || []).map((skill) => (
                  <span
                    key={skill}
                    className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 font-medium text-xs"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <span className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider block mb-1.5 flex items-center gap-1">
                <BookOpen className="w-3.5 h-3.5" /> Wants to Learn:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(viewingStudent.wantsToLearn || []).map((skill) => (
                  <span
                    key={skill}
                    className="px-2.5 py-1 rounded-lg bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 font-medium text-xs"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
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
                  navigate('/sessions?tab=hosting')
                }}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 transition-colors"
              >
                Go to Teaching Slots
              </button>
            </div>
          }
        >
          <div className="space-y-3 text-xs leading-relaxed">
            <p className="text-slate-300">
              You need at least <strong>10 learning credits</strong> to book a session. Your current balance is <strong>{currentStudent?.credits || 0} credits</strong>.
            </p>
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-300">
              <span className="font-bold text-emerald-400 block mb-1">How to earn credits:</span>
              <span>Host a teaching session for other students in your skills ({currentStudent?.canTeach?.join(', ')}) to earn <strong>+20 credits</strong> per completed session!</span>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
