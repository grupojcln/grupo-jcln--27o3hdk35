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
import { AuthProvider } from './stores/useAuthStore'
import { SettingsProvider } from './stores/useSettingsStore'
import { LogProvider } from './stores/useLogStore'
import useAuthStore from './stores/useAuthStore'

const ProtectedRoutes = () => {
  const { user } = useAuthStore()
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
