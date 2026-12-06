import { Calendar, Clock, CheckCircle2, User, Sparkles, XCircle, Star, RotateCcw } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { formatDisplayDate, isSessionInPast } from '../utils/dates'

export default function SessionCard({
  session,
  currentStudentId,
  onJoin,
  onComplete,
  onCancel,
  onRate,
  compact = false,
}) {
  const { students } = useApp()

  if (!session) return null

  const isTutor = currentStudentId && session.tutorId === currentStudentId
  const isLearner = currentStudentId && session.learnerId === currentStudentId
  const isCompleted = session.status === 'completed'
  const isCancelled = session.status === 'cancelled'
  const isPast = isSessionInPast(session)
  const isUpcoming = session.status === 'upcoming' && !isPast
  const isExpired = (session.status === 'upcoming' || session.status === 'available') && isPast
  const isAvailable = session.status === 'available' && !session.learnerId && !isPast

  const learnerStudent = session.learnerId
    ? students.find((s) => s.id === session.learnerId)
    : null
  const tutorStudent = session.tutorId
    ? students.find((s) => s.id === session.tutorId)
    : null

  const partnerName = isTutor ? session.learnerName || 'Open Slot' : session.tutorName
  const partnerAvatar = isTutor
    ? learnerStudent?.avatar || session.learnerAvatar || null
    : tutorStudent?.avatar || session.tutorAvatar || null

  const displayDate = formatDisplayDate(session.date)

  return (
    <div
      className={`rounded-2xl bg-slate-900/70 border border-slate-800/80 p-5 backdrop-blur-md flex flex-col justify-between transition-all duration-200 hover:border-slate-700 ${
        isCompleted
          ? 'opacity-90'
          : isCancelled || isExpired
          ? 'opacity-70 border-rose-900/30'
          : 'hover:shadow-xl hover:shadow-violet-500/5'
      }`}
    >
      <div>
        {/* Header Row: Skill Tag & Status Badge */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-violet-500/10 text-violet-300 border border-violet-500/20">
            {session.skill}
          </span>

          <div className="flex items-center gap-1.5">
            {isUpcoming && (
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-blue-500/15 text-blue-400 border border-blue-500/30">
                Upcoming
              </span>
            )}
            {isCompleted && (
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Completed
              </span>
            )}
            {isAvailable && (
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-purple-500/15 text-purple-300 border border-purple-500/30">
                Open Slot
              </span>
            )}
            {isCancelled && (
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-rose-500/15 text-rose-400 border border-rose-500/30 flex items-center gap-1">
                <XCircle className="w-3 h-3" /> Cancelled
              </span>
            )}
            {isExpired && (
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                Past Date
              </span>
            )}
          </div>
        </div>

        {/* Session Topic / Title */}
        <h3 className="text-base font-bold text-white mb-2 leading-snug">
          {session.topic}
        </h3>

        {/* Description (if not compact) */}
        {!compact && session.description && (
          <p className="text-xs text-slate-400 leading-relaxed mb-4 line-clamp-2">
            {session.description}
          </p>
        )}

        {/* Schedule & Timing Info */}
        <div className="grid grid-cols-2 gap-2 p-3 rounded-xl bg-slate-950/60 border border-slate-800/60 text-xs text-slate-300 mb-4">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-slate-500 shrink-0" />
            <span className="truncate">{displayDate}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-slate-500 shrink-0" />
            <span className="truncate">{session.time}</span>
          </div>
        </div>

        {/* Partner Info Row */}
        <div className="flex items-center justify-between text-xs mb-4">
          <div className="flex items-center gap-2.5 min-w-0">
            {partnerAvatar ? (
              <img
                src={partnerAvatar}
                alt={partnerName}
                className="w-7 h-7 rounded-lg object-cover ring-1 ring-slate-700"
              />
            ) : (
              <div className="w-7 h-7 rounded-lg bg-slate-800 flex items-center justify-center text-slate-400">
                <User className="w-4 h-4" />
              </div>
            )}
            <div className="min-w-0">
              <span className="text-[10px] text-slate-500 block leading-none">
                {isTutor ? 'Learner' : 'Tutor'}
              </span>
              <span className="font-semibold text-slate-200 truncate block">
                {partnerName}
              </span>
            </div>
          </div>

          {/* Credit Flow Indicator */}
          <div className="text-right">
            {isTutor ? (
              <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                +{session.reward || 20} Credits (Earn)
              </span>
            ) : (
              <span className="text-xs font-bold text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
                -{session.cost || 10} Credits (Cost)
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="pt-3 border-t border-slate-800/60 flex flex-col gap-2">
        {/* Available to join (only for non-tutors) */}
        {isAvailable && !isTutor && onJoin && (
          <button
            type="button"
            onClick={() => onJoin(session)}
            className="w-full py-2.5 px-3 rounded-xl font-medium text-xs text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 shadow-md shadow-violet-500/20 flex items-center justify-center gap-2 transition-all"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Join Learning Session (-{session.cost || 10} cr)</span>
          </button>
        )}

        {/* Tutor's own open slot waiting for a learner */}
        {isAvailable && isTutor && (
          <div className="w-full py-2 px-3 rounded-xl text-center text-xs font-medium text-purple-300 bg-purple-500/10 border border-purple-500/20">
            Waiting for a peer learner to join
          </div>
        )}

        {/* Tutor can complete upcoming booked session */}
        {session.status === 'upcoming' && isTutor && session.learnerId && onComplete && (
          <button
            type="button"
            onClick={() => onComplete(session)}
            className="w-full py-2.5 px-3 rounded-xl font-medium text-xs text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-md shadow-emerald-500/20 flex items-center justify-center gap-2 transition-all"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Start &amp; Complete (+{session.reward || 20} cr)</span>
          </button>
        )}

        {/* Learner can cancel upcoming booking */}
        {isUpcoming && isLearner && onCancel && (
          <button
            type="button"
            onClick={() => onCancel(session)}
            className="w-full py-2 px-3 rounded-xl font-medium text-xs text-rose-400 hover:text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 flex items-center justify-center gap-1.5 transition-colors"
          >
            <XCircle className="w-3.5 h-3.5" />
            <span>Cancel & Refund (+{session.cost || 10} cr)</span>
          </button>
        )}

        {/* Completed status & star rating */}
        {isCompleted && (
          <div className="space-y-2">
            <div className="w-full py-2 px-3 rounded-xl text-center text-xs font-semibold text-emerald-400/90 bg-emerald-500/10 border border-emerald-500/20">
              Session Successfully Completed
            </div>

            {isLearner && onRate && (
              <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-950/60 border border-slate-800/80 text-xs">
                <span className="text-slate-400 font-medium">
                  {session.rating ? 'Your rating:' : 'Rate tutor:'}
                </span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((starVal) => {
                    const filled = (session.rating || 0) >= starVal
                    return (
                      <button
                        key={starVal}
                        type="button"
                        onClick={() => onRate(session, starVal)}
                        title={`Rate ${starVal} star${starVal > 1 ? 's' : ''}`}
                        className="p-0.5 hover:scale-125 transition-transform"
                      >
                        <Star
                          className={`w-3.5 h-3.5 ${
                            filled
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-slate-600 hover:text-amber-300'
                          }`}
                        />
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {!isLearner && typeof session.rating === 'number' && (
              <div className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-300 font-semibold">
                <span>Learner Rating</span>
                <span className="flex items-center gap-1">
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                  {session.rating}.0 / 5
                </span>
              </div>
            )}
          </div>
        )}

        {/* Cancelled status indicator */}
        {isCancelled && (
          <div className="w-full py-2 px-3 rounded-xl text-center text-xs font-semibold text-rose-400/90 bg-rose-500/10 border border-rose-500/20 flex items-center justify-center gap-1.5">
            {session.refunded ? (
              <>
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Cancelled • +{session.refundedAmount || session.cost || 10} cr Refunded</span>
              </>
            ) : (
              <span>Session Cancelled</span>
            )}
          </div>
        )}

        {/* Past / Expired status indicator */}
        {isExpired && !(session.status === 'upcoming' && isTutor && session.learnerId && onComplete) && (
          <div className="w-full py-2 px-3 rounded-xl text-center text-xs font-semibold text-amber-300/90 bg-amber-500/10 border border-amber-500/20">
            Session Date Elapsed
          </div>
        )}
      </div>
    </div>
  )
}
