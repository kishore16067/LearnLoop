import { useState } from 'react'
import { Outlet, Navigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import Sidebar from './Sidebar'
import Topbar from './Topbar'
import Toast from './Toast'

export default function Layout() {
  const { currentStudent, toasts, removeToast } = useApp()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // If no student selected, redirect to student selection screen
  if (!currentStudent) {
    return <Navigate to="/login" replace />
  }

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 flex">
      {/* Sidebar Navigation */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main Content Area (offset by sidebar width on large screens) */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        <Topbar onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Global Interactive Toasts */}
      <Toast toasts={toasts} onRemove={removeToast} />
    </div>
  )
}
