import { useLocation } from 'react-router-dom'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { Wallet } from 'lucide-react'
import useFinanceStore from '@/stores/useFinanceStore'
import { formatCurrency, cnStatus } from '@/lib/format'
import { UNITS } from '@/lib/constants'

export function AppHeader() {
  const location = useLocation()
  const { groupStats } = useFinanceStore()

  let title = 'Dashboard Consolidado'
  if (location.pathname.startsWith('/unidade/')) {
    const unitId = location.pathname.split('/')[2]
    const unit = UNITS.find((u) => u.id === unitId)
    if (unit) title = unit.name
  } else if (location.pathname === '/relatorios') {
    title = 'Relatórios Financeiros'
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b bg-white px-4 shadow-sm dark:bg-zinc-950 dark:border-zinc-800">
      <div className="flex items-center gap-4">
        <SidebarTrigger className="md:hidden" />
        <h1 className="text-lg font-semibold text-slate-800 dark:text-slate-100 hidden sm:block animate-fade-in">
          {title}
        </h1>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex flex-col items-end sm:flex-row sm:items-center gap-1 sm:gap-3 bg-slate-50 dark:bg-zinc-900 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-zinc-800 animate-slide-down">
          <span className="text-xs font-medium text-slate-500 uppercase tracking-wider flex items-center gap-1">
            <Wallet className="w-3 h-3" />
            Saldo PagBank Global
          </span>
          <span
            className={`text-lg sm:text-xl font-bold ${groupStats.totalBalance >= 0 ? 'text-primary' : 'text-rose-600'}`}
          >
            {formatCurrency(groupStats.totalBalance)}
          </span>
        </div>
      </div>
    </header>
  )
}
