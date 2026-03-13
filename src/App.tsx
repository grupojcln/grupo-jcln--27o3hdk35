import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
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
import { ShieldAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'

const ProtectedRoutes = () => {
  const { user, profile, loading: authLoading, signOut, refreshProfile } = useAuth()
  const { isLoading: settingsLoading } = useSettingsStore()
  const { isLoading: financeLoading } = useFinanceStore()

  // Prevent UI rendering until we have the profile to correctly block inactive users
  if (authLoading || settingsLoading || financeLoading || (user && !profile)) {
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

  if (profile && !profile.is_active) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 p-4">
        <div className="max-w-md w-full bg-white dark:bg-zinc-900 p-8 rounded-xl shadow-lg border border-slate-200 dark:border-zinc-800 text-center space-y-6">
          <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Acesso Pendente</h2>
          <p className="text-slate-600 dark:text-slate-400">
            Sua conta está aguardando a aprovação de um administrador para acessar o sistema.
          </p>
          <div className="flex flex-col gap-3 pt-4">
            <Button onClick={refreshProfile} variant="outline" className="w-full font-semibold">
              Verificar Status Novamente
            </Button>
            <Button onClick={signOut} variant="ghost" className="w-full text-slate-500">
              Sair da Conta
            </Button>
          </div>
        </div>
      </div>
    )
  }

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
