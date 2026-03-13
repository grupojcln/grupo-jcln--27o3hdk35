import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import { Toaster } from '@/components/ui/toaster'
import { Toaster as Sonner } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import Index from './pages/Index'
import UnitPage from './pages/UnitPage'
import ReportsPage from './pages/ReportsPage'
import SettingsPage from './pages/SettingsPage'
import NotFound from './pages/NotFound'
import Login from './pages/Login'
import Register from './pages/Register'
import Layout from './components/Layout'
import { FinanceProvider } from './stores/useFinanceStore'
import { AuthProvider, useAuth } from './hooks/use-auth'
import { SettingsProvider } from './stores/useSettingsStore'
import { LogProvider } from './stores/useLogStore'
import useSettingsStore from './stores/useSettingsStore'
import useFinanceStore from './stores/useFinanceStore'

const ProtectedRoutes = () => {
  const { user, profile, loading: authLoading, signOut } = useAuth()
  const { isLoading: settingsLoading } = useSettingsStore()
  const { isLoading: financeLoading } = useFinanceStore()
  const navigate = useNavigate()

  useEffect(() => {
    if (user && profile && !profile.is_active) {
      signOut().then(() => {
        navigate('/login', { state: { accountPending: true }, replace: true })
      })
    }
  }, [user, profile, signOut, navigate])

  // Prevent UI rendering until we have the profile to correctly block inactive users
  if (
    authLoading ||
    settingsLoading ||
    financeLoading ||
    (user && profile === null) ||
    (profile && !profile.is_active)
  ) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex flex-col items-center gap-4 animate-fade-in">
          <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 dark:text-slate-400 font-medium">Carregando sistema...</p>
        </div>
      </div>
    )
  }

  if (!user) return <Navigate to="/login" replace />

  return <Layout />
}

const App = () => (
  <BrowserRouter future={{ v7_startTransition: false, v7_relativeSplatPath: false }}>
    <AuthProvider>
      <SettingsProvider>
        <FinanceProvider>
          <LogProvider>
            <TooltipProvider>
              <Toaster />
              <Sonner />
              <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route element={<ProtectedRoutes />}>
                  <Route path="/" element={<Index />} />
                  <Route path="/unidade/:id" element={<UnitPage />} />
                  <Route path="/relatorios" element={<ReportsPage />} />
                  <Route path="/configuracoes" element={<SettingsPage />} />
                  <Route path="/dashboard" element={<Navigate to="/" replace />} />
                </Route>
                <Route path="*" element={<NotFound />} />
              </Routes>
            </TooltipProvider>
          </LogProvider>
        </FinanceProvider>
      </SettingsProvider>
    </AuthProvider>
  </BrowserRouter>
)

export default App
