import { useMemo } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import useFinanceStore from '@/stores/useFinanceStore'
import useSettingsStore from '@/stores/useSettingsStore'
import { BarChartIcon } from 'lucide-react'

export function DailyChart() {
  const { getUnitStats } = useFinanceStore()
  const { units } = useSettingsStore()

  const data = useMemo(() => {
    return units.map((unit) => {
      const stats = getUnitStats(unit.id)
      return {
        name: unit.shortName,
        Entradas: stats.revenueToday,
        Saídas: stats.expensesToday,
      }
    })
  }, [getUnitStats, units])

  return (
    <Card className="col-span-full mb-8 shadow-sm">
      <CardHeader>
        <CardTitle className="text-lg font-medium">Comparativo de Hoje por Unidade</CardTitle>
      </CardHeader>
      <CardContent>
        {units.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-[300px] text-slate-500 bg-slate-50/50 dark:bg-slate-900/30 rounded-lg border border-dashed border-slate-200 dark:border-slate-800 mt-4">
            <div className="w-12 h-12 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center mb-3">
              <BarChartIcon className="w-6 h-6 text-orange-500" />
            </div>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Gráfico Indisponível
            </p>
            <p className="text-xs mt-1">Adicione uma unidade para visualizar os comparativos.</p>
          </div>
        ) : (
          <div className="h-[300px] w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 10, right: 10, left: 10, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748b', fontSize: 12 }}
                  dy={10}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748b', fontSize: 12 }}
                  tickFormatter={(val) => `R$ ${val / 1000}k`}
                />
                <RechartsTooltip
                  cursor={{ fill: '#f1f5f9' }}
                  contentStyle={{
                    borderRadius: '8px',
                    border: 'none',
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                  }}
                  formatter={(value: number) => [
                    `R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
                    '',
                  ]}
                />
                <Legend wrapperStyle={{ paddingTop: '20px' }} />
                <Bar dataKey="Entradas" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={40} />
                <Bar dataKey="Saídas" fill="#f43f5e" radius={[4, 4, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
