import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { getRecommendedTutors } from '../utils/matching'
import CreditCard from '../components/CreditCard'
import SessionCard from '../components/SessionCard'
import Modal from '../components/Modal'
import {
  Sparkles,
  BookOpen,
  CheckCircle2,
  Compass,
  Calendar,
  Users2,
  Activity,
  ArrowRight,
  Star,
  Info,
  History,
  ArrowUpRight,
  ArrowDownRight,
  RotateCcw
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'

export default function Dashboard() {
  const {
    students,
    currentStudent,
    upcomingSessions,
    studentStudyCircles,
    studentActivities,
    studentTransactions,
    completeTeachingSession,
    cancelSession,
  } = useApp()

  const navigate = useNavigate()
  const [selectedPeerModal, setSelectedPeerModal] = useState(null)
  const [showLedgerModal, setShowLedgerModal] = useState(false)

  if (!currentStudent) return null

  const recommendedTutors = getRecommendedTutors(currentStudent, students)

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Welcome Banner */}
      <div className="relative rounded-3xl bg-gradient-to-r from-slate-900/90 via-slate-900/60 to-slate-900/90 border border-slate-800 p-6 sm:p-8 overflow-hidden backdrop-blur-xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <img
              src={currentStudent.avatar}
              alt={currentStudent.name}
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover ring-2 ring-violet-500/50 shadow-xl"
            />
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-300 text-xs font-semibold mb-2">
                <Sparkles className="w-3.5 h-3.5 text-violet-400" />
                <span>Peer Mentor &amp; Learner • {currentStudent.year}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Welcome back, {currentStudent.name}!
              </h1>
              <p className="text-sm text-slate-400 mt-1 max-w-xl">
                Ready to learn something new today? You have active learning credits to book 1-on-1 peer sessions or join study circles.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/discover"
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-medium text-sm flex items-center gap-2 shadow-lg shadow-violet-500/20 transition-all"
            >
              <Compass className="w-4 h-4" />
              <span>Discover Peers</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Reusable CreditCard Component */}
      <CreditCard
        balance={currentStudent.credits}
        earned={currentStudent.creditsEarned || 0}
        spent={currentStudent.creditsSpent || 0}
        studentName={currentStudent.name}
        onTeachClick={() => navigate('/sessions?tab=hosting')}
        onLearnClick={() => navigate('/discover')}
        onViewHistory={() => setShowLedgerModal(true)}
      />

      {/* Upcoming Sessions & Recommended Peers Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upcoming Sessions Column using SessionCard */}
        <div className="lg:col-span-2 rounded-2xl bg-slate-900/60 border border-slate-800/80 p-6 backdrop-blur-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-indigo-400" />
                <h3 className="text-base font-bold text-white">Upcoming Sessions</h3>
              </div>
              <Link to="/sessions" className="text-xs text-violet-400 hover:text-violet-300 font-medium flex items-center gap-1">
                View all ({upcomingSessions.length})
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            {upcomingSessions.length > 0 ? (
              <div className="space-y-3">
                {upcomingSessions.slice(0, 3).map((session) => (
                  <SessionCard
                    key={session.id}
                    session={session}
                    currentStudentId={currentStudent.id}
                    onComplete={(s) => completeTeachingSession(s.id)}
                    onCancel={(s) => cancelSession(s.id)}
                    compact={true}
                  />
                ))}
              </div>
            ) : (
              <div className="py-8 text-center rounded-xl bg-slate-950/40 border border-slate-800/60">
                <Calendar className="w-7 h-7 text-slate-600 mx-auto mb-2" />
                <p className="text-xs font-semibold text-slate-300">No upcoming sessions scheduled</p>
                <p className="text-[11px] text-slate-500 mt-1 mb-3">
                  Book a 1-on-1 mentorship session on the Discover page or join an open slot.
                </p>
                <Link
                  to="/discover"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-violet-400 hover:text-violet-300"
                >
                  <span>Browse Peers</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800/60 text-xs text-slate-400 flex items-center justify-between">
            <span>Fixed Demo Rate: 10 credits to learn, 20 credits to teach</span>
            <Link to="/sessions" className="text-violet-400 hover:underline">Manage schedule</Link>
          </div>
        </div>

        {/* Recommended Peers & Joined Circles Column */}
        <div className="rounded-2xl bg-slate-900/60 border border-slate-800/80 p-6 backdrop-blur-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-violet-400" />
                <h3 className="text-base font-bold text-white">Matched Tutors</h3>
              </div>
              <Link to="/discover" className="text-xs text-violet-400 hover:text-violet-300 font-medium">
                Browse all
              </Link>
            </div>

            <div className="space-y-3">
              {recommendedTutors.length > 0 ? (
                recommendedTutors.slice(0, 3).map((peer) => (
                  <div
                    key={peer.id}
                    className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between gap-3 hover:border-slate-700 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={peer.avatar}
                        alt={peer.name}
                        className="w-10 h-10 rounded-xl object-cover ring-1 ring-violet-500/40 shrink-0"
                      />
                      <div className="min-w-0">
                        <h4 className="text-xs font-bold text-white truncate">{peer.name}</h4>
                        <p className="text-[10px] text-slate-400 truncate">{peer.year}</p>
                        <div className="flex items-center gap-1 mt-0.5">
                          <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                          <span className="text-[10px] font-semibold text-amber-400">{peer.rating}</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-[10px] font-medium text-emerald-400 block mb-1">
                        Teaches: {peer.matchedSkills.join(', ')}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedPeerModal(peer)}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-violet-300 hover:text-white transition-colors"
                      >
                        Preview <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-500 py-4 text-center">No matching tutors found.</p>
              )}
            </div>

            {/* Joined Study Circles Upcoming Preview */}
            {studentStudyCircles.length > 0 && (
              <div className="mt-5 pt-4 border-t border-slate-800/60">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-2.5">
                  Joined Circle Meetings
                </span>
                <div className="space-y-2">
                  {studentStudyCircles.slice(0, 2).map((circle) => (
                    <div
                      key={circle.id}
                      className="p-2.5 rounded-xl bg-slate-950/50 border border-slate-800/60 text-[11px]"
                    >
                      <p className="font-semibold text-emerald-300 truncate">{circle.name}</p>
                      {circle.nextSession && (
                        <p className="text-slate-400 truncate mt-0.5">
                          {circle.nextSession.date} • {circle.nextSession.time}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center justify-between text-xs text-slate-400">
            <span className="flex items-center gap-1.5">
              <Users2 className="w-3.5 h-3.5 text-blue-400" />
              <span>{studentStudyCircles.length} Circles Joined</span>
            </span>
            <Link to="/study-circles" className="text-violet-400 hover:underline">Explore</Link>
          </div>
        </div>
      </div>

      {/* Skills & Recent Activity Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Skills Breakdown */}
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="rounded-2xl bg-slate-900/60 border border-slate-800/80 p-5 backdrop-blur-sm">
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <h4 className="text-sm font-bold text-white">Skills I Teach (+20 cr)</h4>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {currentStudent.canTeach.length > 0 ? (
                currentStudent.canTeach.map((skill) => (
                  <span
                    key={skill}
                    className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 text-xs font-medium"
                  >
                    {skill}
                  </span>
                ))
              ) : (
                <p className="text-xs text-slate-500">Add teaching skills in your profile.</p>
              )}
            </div>
          </div>

          <div className="rounded-2xl bg-slate-900/60 border border-slate-800/80 p-5 backdrop-blur-sm">
            <div className="flex items-center gap-2 mb-3">
              <BookOpen className="w-4 h-4 text-cyan-400" />
              <h4 className="text-sm font-bold text-white">Skills I Learn (-10 cr)</h4>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {currentStudent.wantsToLearn.length > 0 ? (
                currentStudent.wantsToLearn.map((skill) => (
                  <span
                    key={skill}
                    className="px-2.5 py-1 rounded-lg bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 text-xs font-medium"
                  >
                    {skill}
                  </span>
                ))
              ) : (
                <p className="text-xs text-slate-500">Add learning goals in your profile.</p>
              )}
            </div>
          </div>
        </div>

        {/* Recent Activity Feed */}
        <div className="rounded-2xl bg-slate-900/60 border border-slate-800/80 p-5 backdrop-blur-sm">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="w-4 h-4 text-violet-400" />
            <h4 className="text-sm font-bold text-white">Recent Activity</h4>
          </div>

          <div className="space-y-3">
            {studentActivities.length > 0 ? (
              studentActivities.slice(0, 4).map((act) => (
                <div key={act.id} className="text-xs border-l-2 border-violet-500/40 pl-3 py-0.5">
                  <p className="text-slate-300 leading-snug">{act.text}</p>
                  <span className="text-[10px] text-slate-500">{act.timestamp}</span>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-500">No activity logged yet.</p>
            )}
          </div>
        </div>
      </div>

      {/* Peer Preview Modal */}
      {selectedPeerModal && (
        <Modal
          isOpen={!!selectedPeerModal}
          onClose={() => setSelectedPeerModal(null)}
          title={selectedPeerModal.name}
          subtitle={`${selectedPeerModal.year} • ${selectedPeerModal.rating} ★ Rating`}
          icon={Info}
          iconColor="violet"
          footer={
            <div className="flex items-center justify-between w-full">
              <span className="text-xs text-slate-400">10 credits per session</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedPeerModal(null)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 transition-colors"
                >
                  Close
                </button>
                <Link
                  to={`/discover?q=${encodeURIComponent(selectedPeerModal.name)}`}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 transition-all"
                >
                  Book on Discover
                </Link>
              </div>
            </div>
          }
        >
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <img
                src={selectedPeerModal.avatar}
                alt={selectedPeerModal.name}
                className="w-16 h-16 rounded-2xl object-cover ring-2 ring-violet-500/40 shadow-lg"
              />
              <div>
                <p className="text-xs text-slate-300 leading-relaxed">{selectedPeerModal.bio}</p>
                <div className="inline-flex items-center gap-1 mt-2 text-xs text-violet-400 font-semibold">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{selectedPeerModal.credits} Learning Credits Available</span>
                </div>
              </div>
            </div>

            <div>
              <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider block mb-1.5">
                Can Teach:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {selectedPeerModal.canTeach.map((skill) => (
                  <span
                    key={skill}
                    className="text-xs px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 font-medium"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* Credit Transaction History Modal */}
      {showLedgerModal && (
        <Modal
          isOpen={showLedgerModal}
          onClose={() => setShowLedgerModal(false)}
          title="Credit Transaction History"
          subtitle={`Current Balance: ${currentStudent.credits} Credits`}
          icon={History}
          iconColor="violet"
          size="lg"
          footer={
            <button
              type="button"
              onClick={() => setShowLedgerModal(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-slate-800 hover:bg-slate-700 transition-colors"
            >
              Close
            </button>
          }
        >
          <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
            {studentTransactions.length > 0 ? (
              studentTransactions.map((tx) => {
                const isEarn = tx.type === 'earn'
                const isRefund = tx.type === 'refund'
                return (
                  <div
                    key={tx.id}
                    className="p-3 rounded-xl bg-slate-950/70 border border-slate-800/80 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                          isEarn
                            ? 'bg-emerald-500/15 text-emerald-400'
                            : isRefund
                            ? 'bg-amber-500/15 text-amber-400'
                            : 'bg-rose-500/15 text-rose-400'
                        }`}
                      >
                        {isEarn ? (
                          <ArrowUpRight className="w-4 h-4" />
                        ) : isRefund ? (
                          <RotateCcw className="w-4 h-4" />
                        ) : (
                          <ArrowDownRight className="w-4 h-4" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-200 truncate">{tx.description}</p>
                        <p className="text-[10px] text-slate-500">
                          {tx.timestamp} • Balance after: {tx.balanceAfter} cr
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
              <p className="text-xs text-slate-500 text-center py-6">
                No credit transactions recorded yet.
              </p>
            )}
          </div>
        </Modal>
      )}
    </div>
  )
}
