import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import useFinanceStore from '@/stores/useFinanceStore'
import useSettingsStore from '@/stores/useSettingsStore'
import { formatCurrency, formatDate } from '@/lib/format'
import { ArrowUpRight, ArrowDownRight, Activity } from 'lucide-react'

export function RecentActivity() {
  const { transactions } = useFinanceStore()
  const { units } = useSettingsStore()
  const recent = transactions.slice(0, 8)

  return (
    <Card className="shadow-sm h-full">
      <CardHeader>
        <CardTitle className="text-lg font-medium">Últimas Movimentações (Global)</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {recent.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-slate-500 bg-slate-50/50 dark:bg-slate-900/30 rounded-lg border border-dashed border-slate-200 dark:border-slate-800">
              <div className="w-12 h-12 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center mb-3">
                <Activity className="w-6 h-6 text-orange-500" />
              </div>
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Nenhuma movimentação
              </p>
              <p className="text-xs mt-1 text-center max-w-[200px]">
                As atividades de entradas e saídas aparecerão aqui.
              </p>
            </div>
          ) : (
            recent.map((tx) => {
              const unit = units.find((u) => u.id === tx.unitId)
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
                        <Badge
                          variant="outline"
                          className="text-[10px] font-normal px-1.5 py-0 h-4"
                        >
                          {unit?.shortName || 'Excluída'}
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
            })
          )}
        </div>
      </CardContent>
    </Card>
  )
}
