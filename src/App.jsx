import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { Navbar } from './components/Navbar'
import { Dashboard } from './pages/Dashboard'
import { AuthProvider, useAuth } from './context/AuthContext'
import { LoginPage } from './pages/LoginPage'
import { LandingPage } from './pages/LandingPage'
import { Chatbot } from './components/Chatbot'
import { AdminStaffPage } from './pages/AdminStaffPage'
import { AdminRevenuePage } from './pages/AdminRevenuePage'
import { AdminManageStaffPage } from './pages/AdminManageStaffPage'

function AppContent() {
  const { user } = useAuth()
  const location = useLocation()

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300 flex flex-col">
      {(location.pathname === '/portal' || location.pathname.startsWith('/admin')) && <Navbar />}
      <div className="flex-1">
        <Routes>
          {/* Public Landing */}
          <Route path="/" element={<LandingPage />} />
          
          {/* Login/Signup */}
          <Route path="/login" element={user ? <Navigate to="/portal" /> : <LoginPage />} />
          
          {/* Authenticated Dashboard */}
          <Route path="/portal" element={user ? <Dashboard /> : <Navigate to="/login" />} />
          <Route path="/admin/staff" element={user && user.role === 'admin' ? <AdminStaffPage /> : <Navigate to="/login" />} />
          <Route path="/admin/manage" element={user && user.role === 'admin' ? <AdminManageStaffPage /> : <Navigate to="/login" />} />
          <Route path="/admin/revenue" element={user && user.role === 'admin' ? <AdminRevenuePage /> : <Navigate to="/login" />} />

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>
      <Chatbot />
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
