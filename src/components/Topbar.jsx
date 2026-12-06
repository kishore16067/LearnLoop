import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import NotificationPanel from './NotificationPanel'
import {
  Menu,
  Search,
  Bell,
  Coins,
  ChevronDown
} from 'lucide-react'

export default function Topbar({ onToggleSidebar }) {
  const { currentStudent, studentNotifications, markAllNotificationsAsRead, markNotificationAsRead } = useApp()
  const [showNotificationPanel, setShowNotificationPanel] = useState(false)
  const [quickSearch, setQuickSearch] = useState('')
  const navigate = useNavigate()

  const unreadCount = studentNotifications?.filter((n) => n.unread)?.length || 0

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    const q = quickSearch.trim()
    navigate(q ? `/discover?q=${encodeURIComponent(q)}` : '/discover')
  }

  return (
    <header className="sticky top-0 z-30 h-18 bg-[#0B0F19]/80 backdrop-blur-xl border-b border-slate-800/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
      {/* Left: Mobile Menu Toggle & Search Bar */}
      <div className="flex items-center gap-3 sm:gap-4 flex-1 max-w-lg">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="lg:hidden p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors"
          aria-label="Toggle navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Global Search Input */}
        <form onSubmit={handleSearchSubmit} className="relative w-full">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={quickSearch}
            onChange={(e) => setQuickSearch(e.target.value)}
            placeholder="Search skills or peers (e.g. Python, UI/UX, Java, SQL)..."
            className="w-full pl-10 pr-16 py-2 text-xs sm:text-sm rounded-xl bg-slate-900/80 border border-slate-800 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-violet-500/70 focus:ring-1 focus:ring-violet-500/50 transition-all"
          />
          <button
            type="submit"
            className="hidden sm:inline-block absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-slate-400 hover:text-white border border-slate-700/80 rounded-lg px-2 py-0.5 bg-slate-950 transition-colors"
          >
            Search
          </button>
        </form>
      </div>

      {/* Right: Balance, Notifications & Student Info */}
      <div className="flex items-center gap-2 sm:gap-4">
        {/* Credit Balance Badge */}
        {currentStudent && (
          <Link
            to="/profile"
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-gradient-to-r from-violet-500/10 via-indigo-500/10 to-blue-500/10 border border-violet-500/30 text-violet-300 shadow-sm hover:border-violet-400/50 transition-colors"
          >
            <div className="w-6 h-6 rounded-lg bg-violet-600/20 flex items-center justify-center text-violet-400">
              <Coins className="w-3.5 h-3.5" />
            </div>
            <div className="flex flex-col text-left">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                Credits
              </span>
              <span className="text-xs sm:text-sm font-extrabold text-white leading-none">
                {currentStudent.credits}
              </span>
            </div>
          </Link>
        )}

        {/* Notification Bell with Dropdown Panel */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowNotificationPanel(!showNotificationPanel)}
            className="relative p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors"
            aria-label="View notifications"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-violet-600 text-[10px] font-bold text-white flex items-center justify-center ring-2 ring-[#0B0F19]">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          <NotificationPanel
            notifications={studentNotifications || []}
            isOpen={showNotificationPanel}
            onClose={() => setShowNotificationPanel(false)}
            onMarkAllRead={markAllNotificationsAsRead}
            onMarkRead={markNotificationAsRead}
          />
        </div>

        {/* Student Avatar & Name Profile Pill */}
        {currentStudent && (
          <Link
            to="/profile"
            className="flex items-center gap-2.5 p-1.5 sm:px-3 sm:py-1.5 rounded-xl hover:bg-slate-800/60 transition-colors border border-transparent hover:border-slate-800"
          >
            <img
              src={currentStudent.avatar}
              alt={currentStudent.name}
              className="w-8 h-8 rounded-xl object-cover ring-2 ring-violet-500/40"
            />
            <div className="hidden sm:block text-left">
              <p className="text-xs font-bold text-white leading-tight">
                {currentStudent.name}
              </p>
              <p className="text-[10px] text-slate-400 truncate max-w-[100px]">
                {currentStudent.year}
              </p>
            </div>
            <ChevronDown className="hidden sm:block w-3.5 h-3.5 text-slate-500" />
          </Link>
        )}
      </div>
    </header>
  )
}
