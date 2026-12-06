import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AppProvider, useApp } from './context/AppContext'
import Layout from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Discover from './pages/Discover'
import Sessions from './pages/Sessions'
import StudyCircles from './pages/StudyCircles'
import Messages from './pages/Messages'
import Profile from './pages/Profile'

function RootRedirect() {
  const { isAuthenticated } = useApp()
  return <Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          {/* Public login/student selection screen */}
          <Route path="/login" element={<Login />} />

          {/* Root redirector */}
          <Route path="/" element={<RootRedirect />} />

          {/* Authenticated routes wrapped with hybrid Layout (Sidebar + Topbar) */}
          <Route element={<Layout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/discover" element={<Discover />} />
            <Route path="/sessions" element={<Sessions />} />
            <Route path="/study-circles" element={<StudyCircles />} />
            <Route path="/messages" element={<Messages />} />
            <Route path="/profile" element={<Profile />} />
          </Route>

          {/* Fallback route */}
          <Route path="*" element={<RootRedirect />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  )
}
