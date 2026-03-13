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
  type: 'revenue' | 'expense'
}

export function TransactionTable({ transactions, type }: Props) {
  const { deleteTransaction } = useFinanceStore()
  const { toast } = useToast()
  const [searchTerm, setSearchTerm] = useState('')

  const filtered = transactions.filter(
    (tx) =>
      tx.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (tx.supplier && tx.supplier.toLowerCase().includes(searchTerm.toLowerCase())) ||
      tx.amount.toString().includes(searchTerm),
  )

  const handleDelete = (id: string) => {
    if (confirm('Tem certeza que deseja excluir este registro?')) {
      deleteTransaction(id)
      toast({ title: 'Excluído', description: 'Registro removido com sucesso.' })
    }
  }

  return (
    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="flex justify-between items-center">
        <Input
          placeholder="Buscar registro..."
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
              {type === 'expense' && <TableHead>Fornecedor</TableHead>}
              <TableHead className="text-right">Valor</TableHead>
              <TableHead className="w-[80px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={type === 'expense' ? 5 : 4}
                  className="text-center py-12 text-slate-500 bg-slate-50/50 dark:bg-slate-800/20"
                >
                  <div className="flex flex-col items-center justify-center">
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      Nenhum registro encontrado
                    </p>
                    <p className="text-xs mt-1">Nenhuma movimentação foi adicionada ainda.</p>
                  </div>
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
                  {type === 'expense' && (
                    <TableCell>
                      {tx.supplier ? (
                        <Badge
                          variant="outline"
                          className="text-slate-600 bg-slate-50 dark:bg-slate-800/50 dark:text-slate-300 font-normal"
                        >
                          {tx.supplier}
                        </Badge>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </TableCell>
                  )}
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
                <div className="flex flex-wrap items-center gap-2 mt-1">
                  <span className="text-xs text-slate-500">{formatDate(tx.date)}</span>
                  {type === 'expense' && tx.supplier && (
                    <Badge
                      variant="outline"
                      className="text-[10px] px-1.5 py-0 h-4 bg-slate-50 text-slate-600 dark:bg-slate-800/50 dark:text-slate-300 font-normal"
                    >
                      {tx.supplier}
                    </Badge>
                  )}
                </div>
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
        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-10 text-slate-500 border border-dashed rounded-lg bg-slate-50/50 dark:bg-slate-900/30">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Nenhum registro encontrado
            </p>
            <p className="text-xs mt-1">Nenhuma movimentação foi adicionada.</p>
          </div>
        )}
      </div>
    </div>
  )
}
