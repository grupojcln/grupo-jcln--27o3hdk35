import { useState } from 'react'
import { formatCurrency, formatDate } from '@/lib/format'
import { Transaction } from '@/types'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Trash2, ArrowUpRight, ArrowDownRight } from 'lucide-react'
import useFinanceStore from '@/stores/useFinanceStore'
import { useToast } from '@/hooks/use-toast'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'

interface Props {
  transactions: Transaction[]
}

export function TransactionTable({ transactions }: Props) {
  const { deleteTransaction } = useFinanceStore()
  const { toast } = useToast()
  const [searchTerm, setSearchTerm] = useState('')

  const filtered = transactions.filter(
    (tx) =>
      tx.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.amount.toString().includes(searchTerm),
  )

  const handleDelete = (id: string) => {
    if (confirm('Tem certeza que deseja excluir este registro?')) {
      deleteTransaction(id)
      toast({ title: 'Excluído', description: 'Registro removido com sucesso.' })
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <Input
          placeholder="Buscar transação..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-xs bg-white dark:bg-slate-900"
        />
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block rounded-md border bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
        <Table>
          <TableHeader className="bg-slate-50 dark:bg-slate-800/50">
            <TableRow>
              <TableHead>Data</TableHead>
              <TableHead>Descrição</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead className="text-right">Valor</TableHead>
              <TableHead className="w-[80px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-slate-500">
                  Nenhum registro encontrado.
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((tx) => (
                <TableRow
                  key={tx.id}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                >
                  <TableCell className="font-medium">{formatDate(tx.date)}</TableCell>
                  <TableCell>{tx.description}</TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={
                        tx.type === 'revenue'
                          ? 'text-emerald-600 border-emerald-200 bg-emerald-50 dark:bg-emerald-950/30'
                          : 'text-rose-600 border-rose-200 bg-rose-50 dark:bg-rose-950/30'
                      }
                    >
                      {tx.type === 'revenue' ? 'Entrada' : 'Saída'}
                    </Badge>
                  </TableCell>
                  <TableCell
                    className={`text-right font-semibold ${tx.type === 'revenue' ? 'text-emerald-600' : 'text-rose-600'}`}
                  >
                    {tx.type === 'revenue' ? '+' : '-'}
                    {formatCurrency(tx.amount)}
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(tx.id)}
                      className="h-8 w-8 text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Mobile Cards */}
      <div className="grid gap-3 md:hidden">
        {filtered.map((tx) => (
          <div
            key={tx.id}
            className="bg-white dark:bg-slate-900 p-4 rounded-lg border shadow-sm flex items-center justify-between"
          >
            <div className="flex items-start gap-3">
              <div
                className={`mt-1 p-2 rounded-full ${tx.type === 'revenue' ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}
              >
                {tx.type === 'revenue' ? (
                  <ArrowUpRight className="w-4 h-4" />
                ) : (
                  <ArrowDownRight className="w-4 h-4" />
                )}
              </div>
              <div>
                <p className="font-medium text-slate-800 dark:text-slate-200 text-sm leading-tight">
                  {tx.description}
                </p>
                <p className="text-xs text-slate-500 mt-1">{formatDate(tx.date)}</p>
              </div>
            </div>
            <div className="flex flex-col items-end gap-2">
              <span
                className={`font-bold ${tx.type === 'revenue' ? 'text-emerald-600' : 'text-rose-600'}`}
              >
                {tx.type === 'revenue' ? '+' : '-'}
                {formatCurrency(tx.amount)}
              </span>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => handleDelete(tx.id)}
                className="h-6 w-6 -mr-2 text-slate-400 hover:text-rose-600"
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
