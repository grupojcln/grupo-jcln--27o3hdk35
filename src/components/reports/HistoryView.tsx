import { useState } from 'react'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { CalendarIcon } from 'lucide-react'
import useFinanceStore from '@/stores/useFinanceStore'
import useSettingsStore from '@/stores/useSettingsStore'
import { formatCurrency, formatDate } from '@/lib/format'
import { Badge } from '@/components/ui/badge'

const MONTHS = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
]
const YEARS = ['2023', '2024', '2025', '2026']

export function HistoryView() {
  const { transactions } = useFinanceStore()
  const { units } = useSettingsStore()
  const [view, setView] = useState<'daily' | 'monthly' | 'yearly'>('daily')
  const [date, setDate] = useState<Date | undefined>(new Date())
  const [month, setMonth] = useState((new Date().getMonth() + 1).toString().padStart(2, '0'))
  const [year, setYear] = useState(new Date().getFullYear().toString())

  const filtered = transactions.filter((tx) => {
    if (view === 'daily' && date) {
      const y = date.getFullYear()
      const m = String(date.getMonth() + 1).padStart(2, '0')
      const d = String(date.getDate()).padStart(2, '0')
      return tx.date.startsWith(`${y}-${m}-${d}`)
    }
    if (view === 'monthly') {
      return tx.date.startsWith(`${year}-${month}`)
    }
    if (view === 'yearly') {
      return tx.date.startsWith(year)
    }
    return false
  })

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center bg-white dark:bg-slate-900 p-4 rounded-lg border shadow-sm">
        <Select value={view} onValueChange={(v: any) => setView(v)}>
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="Visualização" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="daily">Diário</SelectItem>
            <SelectItem value="monthly">Mensal</SelectItem>
            <SelectItem value="yearly">Anual</SelectItem>
          </SelectContent>
        </Select>

        {view === 'daily' && (
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className="w-[220px] justify-start text-left font-normal bg-transparent"
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {date ? formatDate(date) : <span>Selecione uma data</span>}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar mode="single" selected={date} onSelect={setDate} initialFocus />
            </PopoverContent>
          </Popover>
        )}

        {view === 'monthly' && (
          <div className="flex gap-2">
            <Select value={month} onValueChange={setMonth}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Mês" />
              </SelectTrigger>
              <SelectContent>
                {MONTHS.map((m, i) => {
                  const val = String(i + 1).padStart(2, '0')
                  return (
                    <SelectItem key={val} value={val}>
                      {m}
                    </SelectItem>
                  )
                })}
              </SelectContent>
            </Select>
            <Select value={year} onValueChange={setYear}>
              <SelectTrigger className="w-[100px]">
                <SelectValue placeholder="Ano" />
              </SelectTrigger>
              <SelectContent>
                {YEARS.map((y) => (
                  <SelectItem key={y} value={y}>
                    {y}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {view === 'yearly' && (
          <Select value={year} onValueChange={setYear}>
            <SelectTrigger className="w-[120px]">
              <SelectValue placeholder="Ano" />
            </SelectTrigger>
            <SelectContent>
              {YEARS.map((y) => (
                <SelectItem key={y} value={y}>
                  {y}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      <div className="rounded-md border bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
        <Table>
          <TableHeader className="bg-slate-50 dark:bg-slate-800/50">
            <TableRow>
              <TableHead>Unidade</TableHead>
              <TableHead>Data</TableHead>
              <TableHead>Descrição</TableHead>
              <TableHead className="text-right">Valor</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="text-center py-12 text-slate-500 bg-slate-50/50 dark:bg-slate-900/30"
                >
                  <div className="flex flex-col items-center justify-center">
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      Nenhum registro encontrado
                    </p>
                    <p className="text-xs mt-1">Não há movimentações para o período selecionado.</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((tx) => {
                const unit = units.find((u) => u.id === tx.unitId)
                const isRevenue = tx.type === 'revenue'
                return (
                  <TableRow
                    key={tx.id}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {unit && (
                          <img src={unit.logo} alt={unit.name} className="w-5 h-5 object-contain" />
                        )}
                        <span className="font-medium text-slate-800 dark:text-slate-200">
                          {unit?.shortName || 'Unidade Excluída'}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-slate-600 dark:text-slate-400">
                      {formatDate(tx.date)}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                          {tx.description}
                        </span>
                        {tx.supplier && (
                          <Badge
                            variant="outline"
                            className="w-fit text-[10px] py-0 font-normal bg-slate-50 dark:bg-slate-800/50"
                          >
                            {tx.supplier}
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell
                      className={`text-right font-semibold ${isRevenue ? 'text-emerald-600' : 'text-rose-600'}`}
                    >
                      {isRevenue ? '+' : '-'}
                      {formatCurrency(tx.amount)}
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
