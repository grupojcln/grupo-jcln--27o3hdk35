import { Link } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ArrowRight, TrendingUp, TrendingDown, Building2 } from 'lucide-react'
import useFinanceStore from '@/stores/useFinanceStore'
import useSettingsStore from '@/stores/useSettingsStore'
import { formatCurrency, cnStatus } from '@/lib/format'
import { cn } from '@/lib/utils'
import { CloudImage } from '@/components/ui/cloud-image'

export function UnitGrid() {
  const { getUnitStats } = useFinanceStore()
  const { units } = useSettingsStore()

  if (units.length === 0) {
    return (
      <Card className="mb-8 border-dashed border-2 bg-slate-50/50 dark:bg-slate-900/20 shadow-sm">
        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
          <div className="w-16 h-16 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center mb-4">
            <Building2 className="w-8 h-8 text-orange-500" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
            Bem-vindo ao Sistema
          </h3>
          <p className="text-slate-500 max-w-md mb-6">
            O ambiente está pronto para uso. As empresas já estão configuradas e bloqueadas.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-8">
      {units.map((unit) => {
        const stats = getUnitStats(unit.id)

        return (
          <Card
            key={unit.id}
            className="transition-all duration-200 group relative bg-card hover:shadow-md"
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-base font-bold flex items-center gap-3">
                <div className="w-10 h-10 rounded-md bg-white border border-slate-200 dark:border-zinc-700 flex items-center justify-center p-1 shadow-sm overflow-hidden pointer-events-none shrink-0">
                  <CloudImage
                    src={unit.logo_url}
                    version={unit.logo_versao}
                    fallbackText={unit.shortName}
                    className="w-full h-full object-contain"
                  />
                </div>
                <span className="truncate" translate="no">
                  {unit.name}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="pb-2">
              <div className="mt-2 space-y-2">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-500">Hoje (Entradas)</span>
                  <span className="font-medium text-emerald-600 flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" />
                    {formatCurrency(stats.revenueToday)}
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-500">Hoje (Saídas)</span>
                  <span className="font-medium text-rose-600 flex items-center gap-1">
                    <TrendingDown className="w-3 h-3" />
                    {formatCurrency(stats.expensesToday)}
                  </span>
                </div>
                <div className="pt-3 border-t mt-3 flex justify-between items-center">
                  <span className="font-medium text-sm">Saldo da Unidade</span>
                  <span className={cn('font-bold text-lg', cnStatus(stats.balance, 'balance'))}>
                    {formatCurrency(stats.balance)}
                  </span>
                </div>
              </div>
            </CardContent>
            <CardFooter className="pt-2">
              <Button
                variant="ghost"
                className="w-full text-xs text-slate-500 hover:text-slate-900 group-hover:bg-slate-100 dark:hover:text-white dark:group-hover:bg-slate-800"
                asChild
              >
                <Link to={`/unidade/${unit.id}`}>
                  Ver Detalhes <ArrowRight className="w-3 h-3 ml-2" />
                </Link>
              </Button>
            </CardFooter>
          </Card>
        )
      })}
    </div>
  )
}
