import { Coins, ArrowUpRight, ArrowDownRight, Sparkles, History } from 'lucide-react'

export default function CreditCard({
  balance = 0,
  earned = 0,
  spent = 0,
  studentName = '',
  onTeachClick,
  onLearnClick,
  onViewHistory,
}) {
  return (
    <div className="relative rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900/90 to-indigo-950/50 border border-violet-500/30 p-6 sm:p-7 backdrop-blur-xl shadow-2xl shadow-violet-500/10 overflow-hidden">
      {/* Background radial glow */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-60 h-60 bg-blue-600/10 rounded-full blur-2xl pointer-events-none" />

      <div className="relative z-10">
        {/* Top Header Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-violet-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-violet-500/25">
              <Coins className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">
                {studentName ? `${studentName}'s Learning Credits` : 'Learning Credits Wallet'}
              </h3>
              <p className="text-xs text-slate-400">
                Peer Skill Exchange Currency
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            {onViewHistory && (
              <button
                type="button"
                onClick={onViewHistory}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold transition-colors"
              >
                <History className="w-3.5 h-3.5 text-violet-400" />
                <span>Credit History</span>
              </button>
            )}
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-violet-400" />
              <span>SDG 4: Quality Education</span>
            </div>
          </div>
        </div>

        {/* Main Balance Display */}
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-4 mb-6 pb-6 border-b border-slate-800/80">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-1">
              Active Credit Balance
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl sm:text-5xl font-black tracking-tight text-white">
                {balance}
              </span>
              <span className="text-base sm:text-lg font-bold text-violet-400">
                Credits
              </span>
            </div>
          </div>

          <div className="text-xs text-slate-400 bg-slate-950/60 border border-slate-800/80 p-3 rounded-xl max-w-xs">
            <span className="font-semibold text-slate-200 block mb-0.5">Fixed Exchange Rate:</span>
            <span>+20 cr per completed teaching • -10 cr per learning session</span>
          </div>
        </div>

        {/* Breakdown Indicators: Earned vs Spent */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div
            onClick={onTeachClick}
            className={`p-4 rounded-2xl bg-slate-950/50 border border-emerald-500/20 flex items-center justify-between transition-colors ${
              onTeachClick ? 'cursor-pointer hover:border-emerald-500/40 hover:bg-slate-950/80' : ''
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <ArrowUpRight className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs text-slate-400 font-medium block">Total Earned</span>
                <span className="text-lg font-bold text-emerald-400">+{earned} Credits</span>
              </div>
            </div>
            <span className="text-[11px] text-emerald-400/80 font-semibold bg-emerald-500/10 px-2 py-0.5 rounded">
              Teaching
            </span>
          </div>

          <div
            onClick={onLearnClick}
            className={`p-4 rounded-2xl bg-slate-950/50 border border-rose-500/20 flex items-center justify-between transition-colors ${
              onLearnClick ? 'cursor-pointer hover:border-rose-500/40 hover:bg-slate-950/80' : ''
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
                <ArrowDownRight className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs text-slate-400 font-medium block">Total Spent</span>
                <span className="text-lg font-bold text-rose-400">-{spent} Credits</span>
              </div>
            </div>
            <span className="text-[11px] text-rose-400/80 font-semibold bg-rose-500/10 px-2 py-0.5 rounded">
              Learning
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
