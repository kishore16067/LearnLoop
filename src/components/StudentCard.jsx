import { Star, Coins, CheckCircle2, BookOpen, ArrowRight, Sparkles } from 'lucide-react'

export default function StudentCard({
  student,
  variant = 'default',
  onSelect,
  onBook,
  highlightSkill = '',
  isCurrentStudent = false,
}) {
  if (!student) return null

  const isSkillMatched = (skill) => {
    if (!highlightSkill) return false
    return skill.toLowerCase().includes(highlightSkill.toLowerCase())
  }

  return (
    <div
      onClick={onSelect ? () => onSelect(student) : undefined}
      className={`group relative rounded-2xl bg-slate-900/70 border border-slate-800/80 p-5 flex flex-col justify-between transition-all duration-300 backdrop-blur-md ${
        onSelect ? 'cursor-pointer hover:-translate-y-1.5 hover:shadow-2xl hover:border-violet-500/50' : ''
      } ${student.accentBorder || 'hover:border-violet-500/40'} ${
        isCurrentStudent ? 'ring-2 ring-violet-500/60 bg-slate-900/90' : ''
      }`}
    >
      {/* Top subtle surface glow on hover */}
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-b from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

      <div>
        {/* Header: Avatar, Status indicator, and Rating */}
        <div className="flex items-start justify-between mb-4">
          <div className="relative">
            <img
              src={student.avatar}
              alt={student.name}
              className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl object-cover ring-2 ring-slate-700/80 group-hover:ring-violet-500 transition-all shadow-md"
            />
            <span
              className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-[#0B0F19]"
              title="Available for peer sessions"
            />
          </div>

          <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-semibold">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span>{student.rating}</span>
            {student.reviewsCount && (
              <span className="text-[10px] text-amber-400/70">({student.reviewsCount})</span>
            )}
          </div>
        </div>

        {/* Identity */}
        <div className="mb-2">
          <div className="flex items-center gap-2">
            <h3 className="text-base sm:text-lg font-bold text-white group-hover:text-violet-300 transition-colors">
              {student.name}
            </h3>
            {isCurrentStudent && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-300 border border-violet-500/40">
                You
              </span>
            )}
          </div>
          <p className="text-xs font-medium text-slate-400">
            {student.year}
          </p>
        </div>

        {/* Credit balance badge */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-violet-500/10 border border-violet-500/20 text-violet-300 text-xs font-semibold mb-3">
          <Coins className="w-3.5 h-3.5 text-violet-400" />
          <span>{student.credits} Credits Balance</span>
        </div>

        {/* Bio */}
        {variant !== 'compact' && (
          <p className="text-xs text-slate-400 leading-relaxed mb-4 line-clamp-2">
            {student.bio}
          </p>
        )}

        {/* Skills Can Teach */}
        <div className="mb-3">
          <div className="flex items-center gap-1 text-[11px] font-semibold text-emerald-400 uppercase tracking-wider mb-1.5">
            <CheckCircle2 className="w-3 h-3" />
            <span>Can Teach (+20/hr)</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(student.canTeach || []).map((skill) => {
              const matched = isSkillMatched(skill)
              return (
                <span
                  key={skill}
                  className={`text-[11px] font-medium px-2 py-0.5 rounded-md border transition-colors ${
                    matched
                      ? 'bg-emerald-500/25 text-emerald-200 border-emerald-400 ring-1 ring-emerald-400/50'
                      : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20'
                  }`}
                >
                  {skill}
                </span>
              )
            })}
          </div>
        </div>

        {/* Skills Wants to Learn */}
        <div className="mb-4">
          <div className="flex items-center gap-1 text-[11px] font-semibold text-cyan-400 uppercase tracking-wider mb-1.5">
            <BookOpen className="w-3 h-3" />
            <span>Wants to Learn</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(student.wantsToLearn || []).map((skill) => {
              const matched = isSkillMatched(skill)
              return (
                <span
                  key={skill}
                  className={`text-[11px] font-medium px-2 py-0.5 rounded-md border transition-colors ${
                    matched
                      ? 'bg-cyan-500/25 text-cyan-200 border-cyan-400 ring-1 ring-cyan-400/50'
                      : 'bg-cyan-500/10 text-cyan-300 border-cyan-500/20'
                  }`}
                >
                  {skill}
                </span>
              )
            })}
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="mt-2 pt-3 border-t border-slate-800/60">
        {variant === 'login' && (
          <button
            type="button"
            className="w-full py-2.5 px-4 rounded-xl font-medium text-xs text-white bg-slate-800 border border-slate-700/80 group-hover:bg-gradient-to-r group-hover:from-violet-600 group-hover:to-indigo-600 group-hover:border-transparent flex items-center justify-center gap-2 transition-all duration-300 shadow-md group-hover:shadow-violet-500/25"
          >
            <span>Enter Dashboard</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </button>
        )}

        {variant === 'discover' && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                if (onBook) onBook(student)
              }}
              className="flex-1 py-2 px-3 rounded-xl font-medium text-xs text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 flex items-center justify-center gap-1.5 shadow-md shadow-violet-500/20 transition-all"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Book Session</span>
            </button>
            {onSelect && (
              <button
                type="button"
                onClick={() => onSelect(student)}
                className="py-2 px-3 rounded-xl font-medium text-xs text-slate-300 bg-slate-800 hover:bg-slate-700/80 border border-slate-700 transition-colors"
              >
                Profile
              </button>
            )}
          </div>
        )}

        {variant === 'default' && onSelect && (
          <button
            type="button"
            className="w-full py-2 px-3 rounded-xl font-medium text-xs text-slate-300 bg-slate-800/80 hover:bg-slate-800 border border-slate-700/60 flex items-center justify-center gap-1.5 transition-colors"
          >
            <span>View Details</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  )
}
