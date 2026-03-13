import { OverviewCards } from '@/components/dashboard/OverviewCards'
import { UnitGrid } from '@/components/dashboard/UnitGrid'
import { DailyChart } from '@/components/dashboard/DailyChart'
import { RecentActivity } from '@/components/dashboard/RecentActivity'

export default function Index() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Dashboard Geral
        </h2>
        <p className="text-muted-foreground mt-1">
          Acompanhamento financeiro em tempo real de todas as unidades.
        </p>
      </div>

      <OverviewCards />

      <div>
        <h3 className="text-xl font-semibold mb-4 text-slate-800 dark:text-slate-100">
          Desempenho por Unidade
        </h3>
        <UnitGrid />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <DailyChart />
        </div>
        <div className="lg:col-span-1">
          <RecentActivity />
        </div>
      </div>
    </div>
  )
}
