import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowUpCircle, ArrowDownCircle, Wallet } from 'lucide-react'
import useFinanceStore from '@/stores/useFinanceStore'
import { formatCurrency } from '@/lib/format'

export function OverviewCards() {
  const { groupStats } = useFinanceStore()

  return (
    <div className="grid gap-4 md:grid-cols-3 mb-8">
      <Card className="border-emerald-100 bg-emerald-50/30 dark:bg-emerald-950/20 dark:border-emerald-900 shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-emerald-800 dark:text-emerald-300">
            Entradas Totais
          </CardTitle>
          <ArrowUpCircle className="h-4 w-4 text-emerald-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-emerald-700 dark:text-emerald-400">
            {formatCurrency(groupStats.totalRevenue)}
          </div>
        </CardContent>
      </Card>

      <Card className="border-rose-100 bg-rose-50/30 dark:bg-rose-950/20 dark:border-rose-900 shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-rose-800 dark:text-rose-300">
            Saídas Totais
          </CardTitle>
          <ArrowDownCircle className="h-4 w-4 text-rose-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-rose-700 dark:text-rose-400">
            {formatCurrency(groupStats.totalExpenses)}
          </div>
        </CardContent>
      </Card>

      <Card className="bg-black text-white shadow-md relative overflow-hidden border-0">
        <div className="absolute right-6 top-1/2 -translate-y-1/2">
          <div className="relative">
            <Wallet className="w-20 h-20 text-orange-500/20 stroke-[1.5]" />
            <div className="absolute -top-1 -right-2 w-10 h-10 rounded-full bg-orange-500/20 flex items-center justify-center">
              <span className="text-orange-500 font-bold text-sm">R$</span>
            </div>
          </div>
        </div>
        <CardHeader className="pb-2 relative z-10">
          <CardTitle className="text-base font-medium text-slate-300">
            Saldo Líquido Grupo
          </CardTitle>
        </CardHeader>
        <CardContent className="relative z-10">
          <div
            className={`text-4xl font-bold tracking-tight ${groupStats.totalBalance >= 0 ? 'text-orange-500' : 'text-rose-500'}`}
          >
            {formatCurrency(groupStats.totalBalance)}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
