import { useState } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Trash2, Lock, Loader2 } from 'lucide-react'
import useFinanceStore from '@/stores/useFinanceStore'
import { useAuth } from '@/hooks/use-auth'
import useLogStore from '@/stores/useLogStore'
import { useToast } from '@/hooks/use-toast'
import { Transaction } from '@/types'
import { formatCurrency } from '@/lib/format'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

interface TransactionTableProps {
  transactions: Transaction[]
  type: 'revenue' | 'expense'
}

export function TransactionTable({ transactions, type }: TransactionTableProps) {
  const { deleteTransaction } = useFinanceStore()
  const { addLog } = useLogStore()
  const { profile } = useAuth()
  const { toast } = useToast()
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const handleDelete = async (tx: Transaction) => {
    if (tx.parentId) {
      toast({
        title: 'Ação bloqueada',
        description:
          'Esta transação não pode ser deletada diretamente. Por favor, dirija-se até a transação raiz na unidade Escritório JCLN para poder editar ou excluir.',
        variant: 'destructive',
      })
      return
    }

    if (!confirm('Deseja realmente excluir esta transação?')) return

    setDeletingId(tx.id)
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
    } catch (e: any) {
      toast({
        title: 'Erro de Conexão',
        description: e.message || 'Falha ao excluir transação no banco de dados.',
        variant: 'destructive',
      })
    } finally {
      setDeletingId(null)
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
                <TableCell className="font-medium">
                  {tx.description}
                  {tx.parentId && (
                    <span className="ml-2 inline-flex items-center rounded-full bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-medium text-slate-500 dark:text-slate-400">
                      Rateio
                    </span>
                  )}
                </TableCell>
                <TableCell className="text-slate-600 dark:text-slate-400">
                  {type === 'revenue' ? tx.origin : tx.supplier || '-'}
                </TableCell>
                <TableCell
                  className={`text-right font-bold ${type === 'revenue' ? 'text-emerald-600' : 'text-rose-600'}`}
                >
                  {formatCurrency(tx.amount)}
                </TableCell>
                <TableCell>
                  {tx.parentId ? (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-slate-300 dark:text-slate-600 hover:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-not-allowed"
                          onClick={() => handleDelete(tx)}
                        >
                          <Lock className="w-4 h-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent side="left" className="max-w-[250px] text-center">
                        Esta transação não pode ser deletada diretamente. Por favor, dirija-se até a
                        transação raiz na unidade Escritório JCLN para poder editar ou excluir.
                      </TooltipContent>
                    </Tooltip>
                  ) : (
                    <Button
                      variant="ghost"
                      size="icon"
                      disabled={deletingId === tx.id}
                      className="text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                      onClick={() => handleDelete(tx)}
                    >
                      {deletingId === tx.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  )
}
