import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import useFinanceStore from '@/stores/useFinanceStore'
import { UNITS } from '@/lib/constants'
import { formatCurrency, formatDate } from '@/lib/format'
import { ArrowUpRight, ArrowDownRight } from 'lucide-react'

export function RecentActivity() {
  const { transactions } = useFinanceStore()
  const recent = transactions.slice(0, 8)

  return (
    <Card className="shadow-sm">
      <CardHeader>
        <CardTitle className="text-lg font-medium">Últimas Movimentações (Global)</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {recent.map((tx) => {
            const unit = UNITS.find((u) => u.id === tx.unitId)
            const isRevenue = tx.type === 'revenue'

            return (
              <div
                key={tx.id}
                className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors border border-transparent hover:border-slate-100 dark:hover:border-slate-800"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`p-2 rounded-full ${isRevenue ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}
                  >
                    {isRevenue ? (
                      <ArrowUpRight className="w-4 h-4" />
                    ) : (
                      <ArrowDownRight className="w-4 h-4" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-sm text-slate-800 dark:text-slate-200">
                      {tx.description}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                      <Badge variant="outline" className="text-[10px] font-normal px-1.5 py-0 h-4">
                        {unit?.shortName}
                      </Badge>
                      <span>{formatDate(tx.date)}</span>
                    </div>
                  </div>
                </div>
                <div
                  className={`font-semibold ${isRevenue ? 'text-emerald-600' : 'text-rose-600'}`}
                >
                  {isRevenue ? '+' : '-'}
                  {formatCurrency(tx.amount)}
                </div>
              </div>
            )
          })}
          {recent.length === 0 && (
            <div className="text-center py-6 text-slate-500 text-sm">
              Nenhuma movimentação recente.
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
