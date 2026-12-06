import { Calendar, Clock, Check, UserPlus, LogOut } from 'lucide-react'
import { useApp } from '../context/AppContext'

export default function StudyCircleCard({
  circle,
  isJoined = false,
  onJoin,
  onLeave,
}) {
  const { students } = useApp()

  if (!circle) return null

  const studentById = new Map(students.map((s) => [s.id, s]))
  const resolvedMembers = (circle.members || [])
    .map((id) => studentById.get(id))
    .filter(Boolean)

  return (
    <div
      className={`group rounded-2xl bg-slate-900/70 border border-slate-800/80 overflow-hidden flex flex-col justify-between backdrop-blur-md transition-all duration-300 hover:border-slate-700 hover:shadow-2xl ${
        isJoined ? 'ring-1 ring-emerald-500/30' : ''
      }`}
    >
      {/* Visual Header Banner */}
      <div className="relative h-32 w-full overflow-hidden bg-slate-950">
        <img
          src={circle.image}
          alt={circle.name}
          className="w-full h-full object-cover opacity-60 group-hover:scale-105 group-hover:opacity-75 transition-all duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent" />

        {/* Top Badges */}
        <div className="absolute top-3 inset-x-3 flex items-center justify-between">
          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-slate-950/80 backdrop-blur-md text-violet-300 border border-white/10">
            {circle.category}
          </span>

          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 backdrop-blur-md text-emerald-300 border border-emerald-500/30">
            100% Free to Join
          </span>
        </div>

        {/* Member Avatars Stack on Banner Bottom */}
        <div className="absolute bottom-2 left-3 flex items-center gap-2">
          <div className="flex -space-x-2 overflow-hidden">
            {resolvedMembers.slice(0, 4).map((member) => (
              <img
                key={member.id}
                src={member.avatar}
                alt={member.name}
                title={member.name}
                className="inline-block h-6 w-6 rounded-full ring-2 ring-slate-900 object-cover"
              />
            ))}
          </div>
          <span className="text-[11px] font-medium text-slate-300 bg-slate-950/70 backdrop-blur-sm px-2 py-0.5 rounded-md">
            {circle.memberCount} members
          </span>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="text-lg font-bold text-white mb-1 group-hover:text-violet-300 transition-colors">
            {circle.name}
          </h3>
          <p className="text-xs font-medium text-violet-400 mb-2.5">
            {circle.topic}
          </p>

          <p className="text-xs text-slate-400 leading-relaxed mb-4 line-clamp-2">
            {circle.description}
          </p>

          {/* Next Scheduled Meeting Box */}
          {circle.nextSession && (
            <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800/80 mb-4 text-xs">
              <div className="flex items-center gap-1.5 text-slate-400 font-semibold mb-1 text-[11px] uppercase tracking-wider">
                <Calendar className="w-3.5 h-3.5 text-violet-400" />
                <span>Next Meeting</span>
              </div>
              <p className="font-bold text-slate-200 mb-1">{circle.nextSession.topic}</p>
              <div className="flex items-center gap-2 text-[11px] text-slate-400">
                <Clock className="w-3 h-3 text-slate-500" />
                <span>{circle.nextSession.date} • {circle.nextSession.time}</span>
              </div>
            </div>
          )}

          {/* Tags */}
          <div className="flex flex-wrap gap-1.5 mb-4">
            {(circle.tags || []).map((tag) => (
              <span
                key={tag}
                className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 border border-slate-700/50"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-3 border-t border-slate-800/60">
          {!isJoined ? (
            <button
              type="button"
              onClick={() => onJoin && onJoin(circle.id)}
              className="w-full py-2.5 px-4 rounded-xl font-medium text-xs text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 shadow-md shadow-violet-500/20 flex items-center justify-center gap-2 transition-all duration-200"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Join Circle (Free)</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <div className="flex-1 py-2 px-3 rounded-xl text-center text-xs font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center gap-1.5">
                <Check className="w-3.5 h-3.5" />
                <span>Joined</span>
              </div>
              {onLeave && (
                <button
                  type="button"
                  onClick={() => onLeave(circle.id)}
                  className="py-2 px-3 rounded-xl text-xs font-medium text-slate-400 hover:text-rose-400 bg-slate-800 hover:bg-rose-500/10 border border-slate-700 hover:border-rose-500/30 transition-colors"
                  title="Leave circle"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
