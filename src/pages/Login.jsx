import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import StudentCard from '../components/StudentCard'
import {
  GraduationCap,
  Sparkles,
  Compass,
  Award,
  Layers
} from 'lucide-react'

export default function Login() {
  const { students, loginAs } = useApp()
  const navigate = useNavigate()

  const handleSelectStudent = (studentId) => {
    loginAs(studentId)
    navigate('/dashboard')
  }

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 flex flex-col relative overflow-hidden">
      {/* Background radial glow orbs */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-to-b from-violet-600/15 via-indigo-600/10 to-transparent blur-3xl pointer-events-none -z-0" />
      <div className="absolute top-1/3 -left-32 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none -z-0" />
      <div className="absolute top-1/3 -right-32 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl pointer-events-none -z-0" />

      {/* Top Header / Nav */}
      <header className="border-b border-white/5 bg-slate-950/40 backdrop-blur-md sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-violet-600 via-indigo-600 to-blue-500 flex items-center justify-center shadow-lg shadow-violet-500/25">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                  LEARNLOOP
                </span>
                <span className="text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-400 border border-violet-500/30">
                  Demo Prototype
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">
                Every student is both a learner and a teacher
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium">
              <Award className="w-3.5 h-3.5" />
              <span>SDG 4: Quality Education</span>
            </div>
            <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-medium">
              <Layers className="w-3.5 h-3.5" />
              <span>SDG 8: Decent Work</span>
            </div>
            <div className="text-xs px-3 py-1.5 rounded-lg bg-slate-800/80 border border-slate-700/80 text-slate-300 font-medium">
              College Evaluation Mode
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 z-10 flex flex-col justify-center">
        {/* Hero Section */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-300 text-xs font-medium mb-5 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-violet-400" />
            <span>Interactive Peer-to-Peer Learning Network</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white mb-4 leading-tight">
            Teach what you know.{' '}
            <span className="bg-gradient-to-r from-violet-400 via-indigo-300 to-cyan-400 bg-clip-text text-transparent">
              Learn what you don't.
            </span>
          </h1>

          <p className="text-slate-400 text-sm sm:text-base leading-relaxed max-w-2xl mx-auto mb-3">
            A peer-exchange ecosystem where students trade skills using learning credits.
            Select any fictional student persona below to enter their interactive dashboard.
          </p>

          <p className="text-xs font-medium text-slate-500">
            Click any profile to test booking, teaching, study circles, and credit workflows.
          </p>
        </div>

        {/* 5 Student Selection Cards using reusable StudentCard */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
          {students.map((student) => (
            <StudentCard
              key={student.id}
              student={student}
              variant="login"
              onSelect={() => handleSelectStudent(student.id)}
            />
          ))}
        </div>

        {/* Prototype Guidance Footer */}
        <div className="mt-14 p-5 rounded-2xl bg-slate-900/40 border border-white/5 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-400 shrink-0">
              <Compass className="w-4 h-4" />
            </div>
            <div>
              <p className="font-semibold text-slate-200">Demonstration Prototype Notice</p>
              <p className="text-slate-400">
                All 5 accounts feature independent schedules, credits, and skills. You can switch personas anytime via the sidebar logout.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4 text-slate-500">
            <span>SDG 4.4 & 4.7 Aligned</span>
            <span>•</span>
            <span>Zero Backend Dependency</span>
          </div>
        </div>
      </main>
    </div>
  )
}
