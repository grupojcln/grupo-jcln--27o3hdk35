import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import useFinanceStore from '@/stores/useFinanceStore'
import useSettingsStore from '@/stores/useSettingsStore'
import { formatCurrency, cnStatus } from '@/lib/format'
import { HistoryView } from '@/components/reports/HistoryView'

export default function ReportsPage() {
  const { getUnitStats, groupStats } = useFinanceStore()
  const { units } = useSettingsStore()

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Relatórios Financeiros
        </h2>
        <p className="text-muted-foreground mt-1">Resumo consolidado e histórico do grupo.</p>
      </div>

      <Tabs defaultValue="balanco" className="w-full">
        <TabsList className="mb-4 bg-slate-100 dark:bg-slate-800">
          <TabsTrigger
            value="balanco"
            className="data-[state=active]:bg-white data-[state=active]:text-primary shadow-sm"
          >
            Balanço Geral
          </TabsTrigger>
          <TabsTrigger
            value="historico"
            className="data-[state=active]:bg-white data-[state=active]:text-primary shadow-sm"
          >
            Histórico
          </TabsTrigger>
        </TabsList>

        <TabsContent value="balanco" className="mt-0 outline-none">
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle>Balanço Geral por Unidade</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Unidade</TableHead>
                      <TableHead className="text-right">Receitas Totais</TableHead>
                      <TableHead className="text-right">Despesas Totais</TableHead>
                      <TableHead className="text-right">Saldo Líquido</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {units.map((unit) => {
                      const stats = getUnitStats(unit.id)
                      return (
                        <TableRow key={unit.id}>
                          <TableCell className="font-medium flex items-center gap-2">
                            <img
                              src={unit.logo}
                              alt={unit.name}
                              className="w-4 h-4 object-contain"
                            />
                            {unit.name}
                          </TableCell>
                          <TableCell className="text-right text-emerald-600">
                            {formatCurrency(stats.revenue)}
                          </TableCell>
                          <TableCell className="text-right text-rose-600">
                            {formatCurrency(stats.expenses)}
                          </TableCell>
                          <TableCell
                            className={`text-right font-bold ${cnStatus(stats.balance, 'balance')}`}
                          >
                            {formatCurrency(stats.balance)}
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                  <tfoot className="bg-slate-50 dark:bg-slate-900 font-bold border-t-2">
                    <TableRow>
                      <TableCell>TOTAL GRUPO JCLN</TableCell>
                      <TableCell className="text-right text-emerald-700">
                        {formatCurrency(groupStats.totalRevenue)}
                      </TableCell>
                      <TableCell className="text-right text-rose-700">
                        {formatCurrency(groupStats.totalExpenses)}
                      </TableCell>
                      <TableCell
                        className={`text-right text-lg ${cnStatus(groupStats.totalBalance, 'balance')}`}
                      >
                        {formatCurrency(groupStats.totalBalance)}
                      </TableCell>
                    </TableRow>
                  </tfoot>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="historico" className="mt-0 outline-none">
          <HistoryView />
        </TabsContent>
      </Tabs>
    </div>
  )
}
