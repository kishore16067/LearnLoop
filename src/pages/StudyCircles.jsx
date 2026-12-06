import { useState } from 'react'
import { useApp } from '../context/AppContext'
import StudyCircleCard from '../components/StudyCircleCard'
import { Users2, Sparkles, CheckCircle2 } from 'lucide-react'

export default function StudyCircles() {
  const {
    studyCircles,
    currentStudent,
    studentStudyCircles,
    joinStudyCircle,
    leaveStudyCircle,
  } = useApp()

  const [filter, setFilter] = useState('all') // 'all' | 'joined' | 'explore'

  const joinedCount = studentStudyCircles.length

  const filteredCircles = studyCircles.filter((circle) => {
    const isMember = (circle.members || []).includes(currentStudent?.id)
    if (filter === 'joined') return isMember
    if (filter === 'explore') return !isMember
    return true
  })

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs font-semibold mb-2">
            <Users2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>Predefined Study Clubs</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Study Circles
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            Join predefined student peer learning circles. Study circles are completely <strong>free to join</strong> and do not deduct any credits.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-4 py-2 rounded-2xl bg-slate-900/80 border border-slate-800 text-xs text-slate-300">
            <span>Enrolled in: <strong className="text-emerald-400">{joinedCount} of {studyCircles.length}</strong> Groups</span>
          </div>
        </div>
      </div>

      {/* Free Participation Explainer */}
      <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-emerald-950/30 via-slate-900/60 to-teal-950/30 border border-emerald-500/30 flex items-center justify-between gap-4 text-xs text-slate-300">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <span className="font-bold text-white block">Community Learning Policy</span>
            <span className="text-slate-400">
              Study Circles are 100% free community spaces. No learning credits are ever charged to participate in group discussions.
            </span>
          </div>
        </div>
        <div className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 font-semibold shrink-0">
          <Sparkles className="w-3.5 h-3.5" />
          <span>0 Credits Required</span>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2 text-xs overflow-x-auto">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded-xl font-bold transition-colors whitespace-nowrap ${
            filter === 'all'
              ? 'bg-violet-600 text-white'
              : 'text-slate-400 hover:text-white bg-slate-900/40 hover:bg-slate-800'
          }`}
        >
          All Circles ({studyCircles.length})
        </button>

        <button
          type="button"
          onClick={() => setFilter('joined')}
          className={`px-4 py-2 rounded-xl font-bold transition-colors whitespace-nowrap ${
            filter === 'joined'
              ? 'bg-violet-600 text-white'
              : 'text-slate-400 hover:text-white bg-slate-900/40 hover:bg-slate-800'
          }`}
        >
          My Joined Circles ({joinedCount})
        </button>

        <button
          type="button"
          onClick={() => setFilter('explore')}
          className={`px-4 py-2 rounded-xl font-bold transition-colors whitespace-nowrap ${
            filter === 'explore'
              ? 'bg-violet-600 text-white'
              : 'text-slate-400 hover:text-white bg-slate-900/40 hover:bg-slate-800'
          }`}
        >
          Available to Join ({studyCircles.length - joinedCount})
        </button>
      </div>

      {/* Circles Grid or Empty State */}
      {filteredCircles.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCircles.map((circle) => {
            const isJoined = (circle.members || []).includes(currentStudent?.id)
            return (
              <StudyCircleCard
                key={circle.id}
                circle={circle}
                isJoined={isJoined}
                onJoin={(id) => joinStudyCircle(id)}
                onLeave={(id) => leaveStudyCircle(id)}
              />
            )
          })}
        </div>
      ) : (
        <div className="p-12 text-center rounded-2xl bg-slate-900/40 border border-slate-800 my-6">
          <Users2 className="w-10 h-10 text-slate-600 mx-auto mb-3" />
          <h4 className="text-base font-bold text-white mb-1">
            {filter === 'joined'
              ? 'You have not joined any study circles yet'
              : 'You are enrolled in every study circle!'}
          </h4>
          <p className="text-xs text-slate-400 max-w-sm mx-auto mb-4">
            {filter === 'joined'
              ? 'Explore available peer study clubs and join for free with zero credit cost.'
              : 'Check your joined circles to review upcoming group meeting times.'}
          </p>
          <button
            type="button"
            onClick={() => setFilter(filter === 'joined' ? 'explore' : 'joined')}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-violet-600 hover:bg-violet-500 transition-colors"
          >
            {filter === 'joined' ? 'Explore Available Circles' : 'View My Joined Circles'}
          </button>
        </div>
      )}
    </div>
  )
}
