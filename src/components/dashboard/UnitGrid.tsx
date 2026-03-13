import { Link } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ArrowRight, TrendingUp, TrendingDown } from 'lucide-react'
import useFinanceStore from '@/stores/useFinanceStore'
import useSettingsStore from '@/stores/useSettingsStore'
import { formatCurrency, cnStatus } from '@/lib/format'

export function UnitGrid() {
  const { getUnitStats } = useFinanceStore()
  const { units } = useSettingsStore()

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-8">
      {units.map((unit) => {
        const stats = getUnitStats(unit.id)

        return (
          <Card key={unit.id} className="hover:shadow-md transition-shadow group">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <img src={unit.logo} alt={unit.name} className="w-5 h-5 object-contain" />
                {unit.name}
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
                  <span className={`font-bold text-lg ${cnStatus(stats.balance, 'balance')}`}>
                    {formatCurrency(stats.balance)}
                  </span>
                </div>
              </div>
            </CardContent>
            <CardFooter className="pt-2">
              <Button
                variant="ghost"
                className="w-full text-xs text-slate-500 hover:text-slate-900 group-hover:bg-slate-100"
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
