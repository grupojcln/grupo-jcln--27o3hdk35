import { useLocation } from 'react-router-dom'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { Wallet } from 'lucide-react'
import useFinanceStore from '@/stores/useFinanceStore'
import useSettingsStore from '@/stores/useSettingsStore'
import { formatCurrency } from '@/lib/format'
import { CloudImage } from '@/components/ui/cloud-image'

export function AppHeader() {
  const location = useLocation()
  const { groupStats } = useFinanceStore()
  const { appLogo, units } = useSettingsStore()

  let title = 'Dashboard Consolidado'
  if (location.pathname.startsWith('/unidade/')) {
    const unitId = location.pathname.split('/')[2]
    const unit = units.find((u) => u.id === unitId)
    if (unit) title = unit.name
  } else if (location.pathname === '/relatorios') {
    title = 'Relatórios Financeiros'
  } else if (location.pathname === '/configuracoes') {
    title = 'Configurações'
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b bg-white px-4 shadow-sm dark:bg-zinc-950 dark:border-zinc-800">
      <div className="flex items-center gap-4">
        <SidebarTrigger className="md:hidden" />

        <div className="hidden sm:flex items-center gap-3 border-r pr-4 mr-1 dark:border-zinc-800">
          {appLogo ? (
            <div className="w-8 h-8 rounded-md overflow-hidden flex items-center justify-center border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 shadow-sm shrink-0">
              <CloudImage
                src={appLogo}
                fallbackText="J"
                className="w-full h-full object-contain p-1"
              />
            </div>
          ) : (
            <div className="w-8 h-8 rounded-md bg-black flex items-center justify-center text-orange-500 border border-orange-500 font-bold shrink-0">
              J
            </div>
          )}
          <span className="font-bold text-slate-800 dark:text-slate-100 tracking-tight">
            GRUPO JCLN
          </span>
        </div>

        <h1 className="text-lg font-semibold text-slate-600 dark:text-slate-300 hidden sm:block animate-fade-in">
          {title}
        </h1>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex flex-col items-end sm:flex-row sm:items-center gap-1 sm:gap-3 bg-slate-50 dark:bg-zinc-900 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-zinc-800 animate-slide-down">
          <span className="text-xs font-medium text-slate-500 uppercase tracking-wider flex items-center gap-1">
            <Wallet className="w-3 h-3" />
            Saldo Global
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
