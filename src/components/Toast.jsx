import { CheckCircle2, AlertTriangle, X, Sparkles } from 'lucide-react'

export default function Toast({ toasts = [], onRemove }) {
  if (!toasts || toasts.length === 0) return null

  const getToastStyle = (type) => {
    switch (type) {
      case 'success':
        return {
          icon: <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />,
          border: 'border-emerald-500/30',
          bg: 'bg-slate-900/95',
          glow: 'shadow-emerald-500/10',
          titleColor: 'text-emerald-300',
        }
      case 'error':
        return {
          icon: <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />,
          border: 'border-rose-500/30',
          bg: 'bg-slate-900/95',
          glow: 'shadow-rose-500/10',
          titleColor: 'text-rose-300',
        }
      default:
        return {
          icon: <Sparkles className="w-5 h-5 text-violet-400 shrink-0" />,
          border: 'border-violet-500/30',
          bg: 'bg-slate-900/95',
          glow: 'shadow-violet-500/10',
          titleColor: 'text-violet-300',
        }
    }
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      {toasts.map((toast) => {
        const style = getToastStyle(toast.type)
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto rounded-2xl ${style.bg} border ${style.border} p-4 shadow-2xl ${style.glow} backdrop-blur-xl flex items-start gap-3 transition-all duration-300 animate-slideIn`}
          >
            <div className="mt-0.5">{style.icon}</div>

            <div className="flex-1 min-w-0">
              <h5 className={`text-xs font-bold ${style.titleColor}`}>
                {toast.title}
              </h5>
              {toast.message && (
                <p className="text-xs text-slate-300 mt-0.5 leading-snug">
                  {toast.message}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => onRemove && onRemove(toast.id)}
              className="p-1 rounded-lg text-slate-500 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
