import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from '@/components/ui/toaster'
import { Toaster as Sonner } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import Index from './pages/Index'
import UnitPage from './pages/UnitPage'
import ReportsPage from './pages/ReportsPage'
import NotFound from './pages/NotFound'
import Layout from './components/Layout'
import { FinanceProvider } from './stores/useFinanceStore'

const App = () => (
  <BrowserRouter future={{ v7_startTransition: false, v7_relativeSplatPath: false }}>
    <FinanceProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Index />} />
            <Route path="/unidade/:id" element={<UnitPage />} />
            <Route path="/relatorios" element={<ReportsPage />} />
            {/* Redirect old potential paths */}
            <Route path="/dashboard" element={<Navigate to="/" replace />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </TooltipProvider>
    </FinanceProvider>
  </BrowserRouter>
)

export default App
