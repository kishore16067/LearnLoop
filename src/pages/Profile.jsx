import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { formatDisplayDate } from '../utils/dates'
import {
  User,
  Star,
  CheckCircle2,
  BookOpen,
  Plus,
  X,
  Coins,
  Award,
  Save,
  History,
  ArrowUpRight,
  ArrowDownRight,
  RotateCcw,
  Calendar
} from 'lucide-react'

export default function Profile() {
  const {
    currentStudent,
    studentTransactions,
    pastSessions,
    updateStudentSkills,
    showToast,
  } = useApp()

  const [editingForStudentId, setEditingForStudentId] = useState(null)
  const [draftCanTeach, setDraftCanTeach] = useState([])
  const [draftWantsToLearn, setDraftWantsToLearn] = useState([])

  const [newTeachSkill, setNewTeachSkill] = useState('')
  const [newLearnSkill, setNewLearnSkill] = useState('')

  if (!currentStudent) return null

  const isEditing = editingForStudentId === currentStudent.id
  const canTeach = isEditing ? draftCanTeach : (currentStudent.canTeach || [])
  const wantsToLearn = isEditing ? draftWantsToLearn : (currentStudent.wantsToLearn || [])

  const handleStartEdit = () => {
    setDraftCanTeach(currentStudent.canTeach || [])
    setDraftWantsToLearn(currentStudent.wantsToLearn || [])
    setNewTeachSkill('')
    setNewLearnSkill('')
    setEditingForStudentId(currentStudent.id)
  }

  // Add skill to teach
  const handleAddTeach = (e) => {
    e.preventDefault()
    const skill = newTeachSkill.trim()
    if (!skill) return
    const exists = draftCanTeach.some((s) => s.toLowerCase() === skill.toLowerCase())
    if (!exists) {
      setDraftCanTeach([...draftCanTeach, skill])
    } else {
      showToast({
        title: 'Skill Already Listed',
        message: `"${skill}" is already in your teaching skills.`,
        type: 'info',
      })
    }
    setNewTeachSkill('')
  }

  // Remove skill to teach
  const handleRemoveTeach = (skillToRemove) => {
    setDraftCanTeach(draftCanTeach.filter((s) => s !== skillToRemove))
  }

  // Add skill to learn
  const handleAddLearn = (e) => {
    e.preventDefault()
    const skill = newLearnSkill.trim()
    if (!skill) return
    const exists = draftWantsToLearn.some((s) => s.toLowerCase() === skill.toLowerCase())
    if (!exists) {
      setDraftWantsToLearn([...draftWantsToLearn, skill])
    } else {
      showToast({
        title: 'Skill Already Listed',
        message: `"${skill}" is already in your learning interests.`,
        type: 'info',
      })
    }
    setNewLearnSkill('')
  }

  // Remove skill to learn
  const handleRemoveLearn = (skillToRemove) => {
    setDraftWantsToLearn(draftWantsToLearn.filter((s) => s !== skillToRemove))
  }

  // Save changes
  const handleSave = () => {
    updateStudentSkills(currentStudent.id, {
      canTeach: draftCanTeach,
      wantsToLearn: draftWantsToLearn,
    })
    setEditingForStudentId(null)
    showToast({
      title: 'Profile Updated',
      message: 'Your teaching and learning skill preferences have been saved.',
      type: 'success',
    })
  }

  // Cancel edit
  const handleCancel = () => {
    setEditingForStudentId(null)
    setNewTeachSkill('')
    setNewLearnSkill('')
  }

  return (
    <div className="space-y-8 animate-fadeIn max-w-5xl mx-auto">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-300 text-xs font-semibold mb-2">
            <User className="w-3.5 h-3.5 text-violet-400" />
            <span>Persona Profile</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            My Student Profile
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Manage your peer teaching skills, learning interests, credit ledger, and session history.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {!isEditing ? (
            <button
              type="button"
              onClick={handleStartEdit}
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-violet-600 hover:bg-violet-500 shadow-md shadow-violet-500/20 transition-all"
            >
              Edit Skills
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCancel}
                className="px-3.5 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 shadow-md shadow-emerald-500/20 flex items-center gap-1.5 transition-all"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Changes</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Profile Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Identity & Bio Card */}
        <div className="rounded-3xl bg-slate-900/60 border border-slate-800/80 p-6 sm:p-7 backdrop-blur-md flex flex-col justify-between">
          <div className="text-center">
            <div className="relative inline-block mx-auto mb-4">
              <img
                src={currentStudent.avatar}
                alt={currentStudent.name}
                className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl object-cover ring-4 ring-violet-500/30 shadow-2xl"
              />
              <span className="absolute bottom-1 right-1 w-5 h-5 rounded-full bg-emerald-500 border-3 border-slate-900" title="Active demo persona" />
            </div>

            <h2 className="text-xl font-black text-white">{currentStudent.name}</h2>
            <p className="text-xs font-medium text-slate-400 mt-0.5">{currentStudent.year}</p>

            {/* Peer Star Rating Display */}
            <div className="flex flex-col items-center gap-1.5 my-4 p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((starVal) => {
                  const isFilled = Math.round(Number(currentStudent.rating)) >= starVal
                  return (
                    <Star
                      key={starVal}
                      className={`w-4 h-4 ${
                        isFilled
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-600'
                      }`}
                    />
                  )
                })}
              </div>
              <span className="text-[11px] text-amber-400 font-semibold">
                {currentStudent.rating} ★ Rating ({currentStudent.reviewsCount || 0} peer reviews)
              </span>
            </div>

            {/* Biography */}
            <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/60 text-left my-4">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                About Me
              </span>
              <p className="text-xs text-slate-300 leading-relaxed">
                {currentStudent.bio}
              </p>
            </div>
          </div>

          {/* Credits Summary */}
          <div className="pt-4 border-t border-slate-800/60 space-y-2">
            <div className="p-3.5 rounded-2xl bg-violet-950/30 border border-violet-500/30 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Coins className="w-4 h-4 text-violet-400" />
                <span className="text-xs font-semibold text-slate-200">Current Balance</span>
              </div>
              <span className="text-sm font-extrabold text-white">
                {currentStudent.credits} Credits
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800 text-center">
                <span className="text-slate-400 block">Earned</span>
                <span className="font-bold text-emerald-400">+{currentStudent.creditsEarned || 0} cr</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800 text-center">
                <span className="text-slate-400 block">Spent</span>
                <span className="font-bold text-rose-400">-{currentStudent.creditsSpent || 0} cr</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Columns: Skills Management */}
        <div className="lg:col-span-2 space-y-6">
          {/* Skills I Can Teach */}
          <div className="rounded-3xl bg-slate-900/60 border border-slate-800/80 p-6 sm:p-7 backdrop-blur-md">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Skills I Teach</h3>
                  <p className="text-xs text-slate-400">Earn +20 credits every time you complete a session</p>
                </div>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                +20 cr / session
              </span>
            </div>

            {/* Teaching Skills Badges */}
            <div className="flex flex-wrap gap-2 mb-4">
              {canTeach.length > 0 ? (
                canTeach.map((skill) => (
                  <span
                    key={skill}
                    className="px-3 py-1.5 rounded-xl bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-xs font-semibold flex items-center gap-2"
                  >
                    <span>{skill}</span>
                    {isEditing && (
                      <button
                        type="button"
                        onClick={() => handleRemoveTeach(skill)}
                        className="hover:text-rose-400 transition-colors"
                        title="Remove skill"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </span>
                ))
              ) : (
                <p className="text-xs text-slate-500">No teaching skills added yet.</p>
              )}
            </div>

            {/* Add Skill Form (when editing) */}
            {isEditing && (
              <form onSubmit={handleAddTeach} className="flex gap-2 pt-3 border-t border-slate-800/60">
                <input
                  type="text"
                  value={newTeachSkill}
                  onChange={(e) => setNewTeachSkill(e.target.value)}
                  placeholder="Add another skill you can teach (e.g. Next.js, Algorithms)..."
                  className="flex-1 px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-violet-500"
                />
                <button
                  type="submit"
                  disabled={!newTeachSkill.trim()}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold text-xs flex items-center gap-1 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </button>
              </form>
            )}
          </div>

          {/* Skills I Want to Learn */}
          <div className="rounded-3xl bg-slate-900/60 border border-slate-800/80 p-6 sm:p-7 backdrop-blur-md">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Skills I Want to Learn</h3>
                  <p className="text-xs text-slate-400">Used to recommend tutors and study circles</p>
                </div>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                -10 cr / session
              </span>
            </div>

            {/* Learning Skills Badges */}
            <div className="flex flex-wrap gap-2 mb-4">
              {wantsToLearn.length > 0 ? (
                wantsToLearn.map((skill) => (
                  <span
                    key={skill}
                    className="px-3 py-1.5 rounded-xl bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 text-xs font-semibold flex items-center gap-2"
                  >
                    <span>{skill}</span>
                    {isEditing && (
                      <button
                        type="button"
                        onClick={() => handleRemoveLearn(skill)}
                        className="hover:text-rose-400 transition-colors"
                        title="Remove skill"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </span>
                ))
              ) : (
                <p className="text-xs text-slate-500">No learning interests added yet.</p>
              )}
            </div>

            {/* Add Learn Skill Form (when editing) */}
            {isEditing && (
              <form onSubmit={handleAddLearn} className="flex gap-2 pt-3 border-t border-slate-800/60">
                <input
                  type="text"
                  value={newLearnSkill}
                  onChange={(e) => setNewLearnSkill(e.target.value)}
                  placeholder="Add another skill to learn (e.g. TypeScript, GraphQL)..."
                  className="flex-1 px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-violet-500"
                />
                <button
                  type="submit"
                  disabled={!newLearnSkill.trim()}
                  className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white font-semibold text-xs flex items-center gap-1 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </button>
              </form>
            )}
          </div>

          {/* SDG Alignment Footer Card */}
          <div className="p-4 rounded-2xl bg-slate-900/40 border border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-violet-400" />
              <span>United Nations SDG 4 (Target 4.4 &amp; 4.7) Peer Learning Platform</span>
            </div>
            <span className="font-semibold text-slate-300">College Prototype</span>
          </div>
        </div>
      </div>

      {/* Credit Transaction History & Session History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Credit Transaction History */}
        <div className="rounded-3xl bg-slate-900/60 border border-slate-800/80 p-6 backdrop-blur-md">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-violet-400" />
              <h3 className="text-base font-bold text-white">Credit Transaction History</h3>
            </div>
            <span className="text-[11px] text-slate-400">
              {studentTransactions.length} entries
            </span>
          </div>

          <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
            {studentTransactions.length > 0 ? (
              studentTransactions.map((tx) => {
                const isEarn = tx.type === 'earn'
                const isRefund = tx.type === 'refund'
                return (
                  <div
                    key={tx.id}
                    className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/70 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                          isEarn
                            ? 'bg-emerald-500/15 text-emerald-400'
                            : isRefund
                            ? 'bg-amber-500/15 text-amber-400'
                            : 'bg-rose-500/15 text-rose-400'
                        }`}
                      >
                        {isEarn ? (
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        ) : isRefund ? (
                          <RotateCcw className="w-3.5 h-3.5" />
                        ) : (
                          <ArrowDownRight className="w-3.5 h-3.5" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-slate-200 truncate">{tx.description}</p>
                        <p className="text-[10px] text-slate-500">
                          {tx.timestamp} • Bal: {tx.balanceAfter} cr
                        </p>
                      </div>
                    </div>
                    <span
                      className={`font-bold shrink-0 ${
                        isEarn
                          ? 'text-emerald-400'
                          : isRefund
                          ? 'text-amber-400'
                          : 'text-rose-400'
                      }`}
                    >
                      {isEarn || isRefund ? `+${tx.amount}` : `-${tx.amount}`} cr
                    </span>
                  </div>
                )
              })
            ) : (
              <p className="text-xs text-slate-500 py-6 text-center">
                No credit transactions recorded yet.
              </p>
            )}
          </div>
        </div>

        {/* Session History */}
        <div className="rounded-3xl bg-slate-900/60 border border-slate-800/80 p-6 backdrop-blur-md">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-indigo-400" />
              <h3 className="text-base font-bold text-white">Session History</h3>
            </div>
            <span className="text-[11px] text-slate-400">
              {pastSessions.length} sessions
            </span>
          </div>

          <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
            {pastSessions.length > 0 ? (
              pastSessions.map((session) => {
                const isTutor = session.tutorId === currentStudent.id
                return (
                  <div
                    key={session.id}
                    className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/70 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-200 truncate">{session.topic}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">
                        {isTutor ? `Taught ${session.learnerName || 'Peer'}` : `Learned from ${session.tutorName}`} • {formatDisplayDate(session.date)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {typeof session.rating === 'number' && (
                        <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-amber-400">
                          <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                          {session.rating}
                        </span>
                      )}
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          session.status === 'completed'
                            ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                            : session.status === 'cancelled'
                            ? 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                            : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                        }`}
                      >
                        {session.status === 'completed'
                          ? 'Completed'
                          : session.status === 'cancelled'
                          ? 'Cancelled'
                          : 'Past Date'}
                      </span>
                    </div>
                  </div>
                )
              })
            ) : (
              <p className="text-xs text-slate-500 py-6 text-center">
                No completed or cancelled sessions yet.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
