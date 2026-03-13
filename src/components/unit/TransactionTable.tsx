import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Trash2 } from 'lucide-react'
import useFinanceStore from '@/stores/useFinanceStore'
import { useAuth } from '@/hooks/use-auth'
import useLogStore from '@/stores/useLogStore'
import { useToast } from '@/hooks/use-toast'
import { Transaction } from '@/types'
import { formatCurrency } from '@/lib/format'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

interface TransactionTableProps {
  transactions: Transaction[]
  type: 'revenue' | 'expense'
}

export function TransactionTable({ transactions, type }: TransactionTableProps) {
  const { deleteTransaction } = useFinanceStore()
  const { addLog } = useLogStore()
  const { profile } = useAuth()
  const { toast } = useToast()

  const handleDelete = async (tx: Transaction) => {
    if (!confirm('Deseja realmente excluir esta transação?')) return

    try {
      await deleteTransaction(tx.id)
      await addLog({
        userId: profile?.id || 'unknown',
        userName: profile?.name || 'Unknown',
        action: `Excluiu ${type === 'revenue' ? 'recebimento' : 'despesa'} de ${formatCurrency(tx.amount)}`,
        unitId: tx.unitId,
      })
      toast({
        title: 'Sucesso',
        description: 'Transação excluída com sucesso.',
      })
    } catch (e) {
      toast({
        title: 'Erro',
        description: 'Falha ao excluir transação.',
        variant: 'destructive',
      })
    }
  }

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-lg border border-slate-200 dark:border-zinc-800 shadow-sm overflow-hidden">
      <Table>
        <TableHeader className="bg-slate-50 dark:bg-zinc-950">
          <TableRow>
            <TableHead>Data</TableHead>
            <TableHead>Descrição</TableHead>
            <TableHead>Origem / Fornecedor</TableHead>
            <TableHead className="text-right">Valor</TableHead>
            <TableHead className="w-[80px]"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {transactions.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="text-center py-6 text-slate-500">
                Nenhuma transação encontrada.
              </TableCell>
            </TableRow>
          ) : (
            transactions.map((tx) => (
              <TableRow key={tx.id} className="hover:bg-slate-50 dark:hover:bg-zinc-800/50">
                <TableCell>{format(new Date(tx.date), "dd 'de' MMM", { locale: ptBR })}</TableCell>
                <TableCell className="font-medium">{tx.description}</TableCell>
                <TableCell className="text-slate-600 dark:text-slate-400">
                  {type === 'revenue' ? tx.origin : tx.supplier || '-'}
                </TableCell>
                <TableCell
                  className={`text-right font-bold ${type === 'revenue' ? 'text-emerald-600' : 'text-rose-600'}`}
                >
                  {formatCurrency(tx.amount)}
                </TableCell>
                <TableCell>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                    onClick={() => handleDelete(tx)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  )
}
