import { useEffect, useRef } from 'react'
import {
  Bell,
  Coins,
  Calendar,
  Users2,
  Sparkles,
  CheckCheck,
  X,
  Info
} from 'lucide-react'

export default function NotificationPanel({
  notifications = [],
  isOpen,
  onClose,
  onMarkAllRead,
  onMarkRead,
}) {
  const panelRef = useRef(null)

  // Close when clicked outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (panelRef.current && !panelRef.current.contains(event.target)) {
        onClose && onClose()
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  const unreadCount = notifications.filter((n) => n.unread).length

  const getIconForType = (type) => {
    switch (type) {
      case 'credits':
        return <Coins className="w-4 h-4 text-violet-400" />
      case 'session':
        return <Calendar className="w-4 h-4 text-indigo-400" />
      case 'circle':
        return <Users2 className="w-4 h-4 text-emerald-400" />
      default:
        return <Sparkles className="w-4 h-4 text-cyan-400" />
    }
  }

  return (
    <div
      ref={panelRef}
      className="absolute right-0 mt-3 w-80 sm:w-96 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl z-50 overflow-hidden backdrop-blur-xl animate-fadeIn"
    >
      {/* Top Header */}
      <div className="px-4 py-3.5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-violet-400" />
          <h4 className="text-sm font-bold text-white">Notifications</h4>
          {unreadCount > 0 && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-300 border border-violet-500/30">
              {unreadCount} new
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {unreadCount > 0 && onMarkAllRead && (
            <button
              type="button"
              onClick={onMarkAllRead}
              className="text-[11px] font-medium text-slate-400 hover:text-violet-300 flex items-center gap-1 transition-colors"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span>Mark all read</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Notifications List */}
      <div className="max-h-96 overflow-y-auto divide-y divide-slate-800/60 p-2 space-y-1">
        {notifications.length > 0 ? (
          notifications.map((notif) => (
            <div
              key={notif.id}
              onClick={() => notif.unread && onMarkRead && onMarkRead(notif.id)}
              className={`p-3 rounded-xl transition-colors flex items-start gap-3 ${
                notif.unread
                  ? 'bg-slate-950/80 border border-violet-500/20 cursor-pointer hover:border-violet-500/40'
                  : 'bg-slate-900/40 hover:bg-slate-800/40'
              }`}
            >
              <div className="w-8 h-8 rounded-xl bg-slate-800/80 border border-slate-700/60 flex items-center justify-center shrink-0 mt-0.5">
                {getIconForType(notif.type)}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1 mb-0.5">
                  <h5 className="text-xs font-bold text-slate-200 truncate">
                    {notif.title}
                  </h5>
                  {notif.unread && (
                    <span className="w-2 h-2 rounded-full bg-violet-400 shrink-0" />
                  )}
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed line-clamp-2">
                  {notif.message}
                </p>
                <span className="text-[10px] text-slate-500 block mt-1">
                  {notif.timestamp}
                </span>
              </div>
            </div>
          ))
        ) : (
          <div className="py-8 text-center text-slate-500 text-xs">
            <Info className="w-6 h-6 mx-auto mb-2 text-slate-600" />
            <p>No notifications at the moment</p>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-4 py-2.5 border-t border-slate-800 bg-slate-950/40 text-center">
        <span className="text-[11px] text-slate-500">
          Peer updates update automatically in real-time
        </span>
      </div>
    </div>
  )
}
