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

      <Card className="bg-black text-white shadow-md relative overflow-hidden border-2 border-transparent">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <Wallet className="w-24 h-24 text-primary" />
        </div>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
          <CardTitle className="text-sm font-medium text-slate-300">Saldo Líquido Grupo</CardTitle>
          <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
            <span className="text-primary font-bold text-xs">R$</span>
          </div>
        </CardHeader>
        <CardContent className="relative z-10">
          <div
            className={`text-3xl font-bold ${groupStats.totalBalance >= 0 ? 'text-primary' : 'text-rose-400'}`}
          >
            {formatCurrency(groupStats.totalBalance)}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
