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
import { Trash2, Edit, ShieldAlert, Lock } from 'lucide-react'
import useFinanceStore from '@/stores/useFinanceStore'
import useLogStore from '@/stores/useLogStore'
import useAuthStore from '@/stores/useAuthStore'
import { useToast } from '@/hooks/use-toast'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { EditTransactionForm } from './EditTransactionForm'

export function TransactionTable({
  transactions,
  type,
}: {
  transactions: Transaction[]
  type: 'revenue' | 'expense'
}) {
  const { deleteTransaction, deleteTransactions } = useFinanceStore()
  const { addLog } = useLogStore()
  const { user } = useAuthStore()
  const { toast } = useToast()
  const [term, setTerm] = useState('')
  const [selIds, setSelIds] = useState<Set<string>>(new Set())
  const [editingTx, setEditingTx] = useState<Transaction | null>(null)
  const [restrictedModalOpen, setRestrictedModalOpen] = useState(false)

  const filtered = transactions.filter(
    (t) =>
      t.description.toLowerCase().includes(term.toLowerCase()) ||
      t.supplier?.toLowerCase().includes(term.toLowerCase()) ||
      t.origin?.toLowerCase().includes(term.toLowerCase()) ||
      t.amount.toString().includes(term),
  )

  const handleDel = (id: string) => {
    const tx = transactions.find((t) => t.id === id)
    if (tx?.parentId) {
      setRestrictedModalOpen(true)
      return
    }
    if (confirm('Deseja excluir este registro?')) {
      deleteTransaction(id)
      if (user && tx)
        addLog({
          userId: user.id,
          userName: user.name,
          action: 'delete',
          description: `Deletado: ${tx.description}`,
        })
      setSelIds((p) => {
        const n = new Set(p)
        n.delete(id)
        return n
      })
      toast({ title: 'Excluído', description: 'Registro removido.' })
    }
  }

  const handleEdit = (tx: Transaction) => {
    if (tx.parentId) {
      setRestrictedModalOpen(true)
      return
    }
    setEditingTx(tx)
  }

  const handleBulk = () => {
    deleteTransactions(Array.from(selIds))
    if (user)
      addLog({
        userId: user.id,
        userName: user.name,
        action: 'delete',
        description: `Lote: ${selIds.size} removidos.`,
      })
    setSelIds(new Set())
    toast({ title: 'Excluídos', description: 'Registros removidos.' })
  }

  const toggleAll = (c: boolean | 'indeterminate') => {
    if (c === true) {
      const selectable = filtered.filter((t) => !t.parentId)
      setSelIds(new Set(selectable.map((t) => t.id)))
    } else {
      setSelIds(new Set())
    }
  }

  const toggleOne = (id: string, c: boolean) => {
    const tx = transactions.find((t) => t.id === id)
    if (tx?.parentId && c) {
      setRestrictedModalOpen(true)
      return
    }
    setSelIds((p) => {
      const n = new Set(p)
      if (c) n.add(id)
      else n.delete(id)
      return n
    })
  }

  const selectableCount = filtered.filter((t) => !t.parentId).length
  const allSel = selectableCount > 0 && selIds.size === selectableCount
  const sum = Array.from(selIds).reduce(
    (a, id) => a + (transactions.find((t) => t.id === id)?.amount || 0),
    0,
  )

  return (
    <div className="space-y-4 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <Input
          placeholder="Buscar registro..."
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          className="max-w-xs bg-white dark:bg-slate-900"
        />
        {selIds.size > 0 && (
          <div className="flex items-center gap-4 bg-slate-50 dark:bg-slate-800 p-2 px-3 rounded-md border w-full sm:w-auto">
            <span className="text-sm font-medium">{selIds.size} selecionados</span>
            <span
              className={`font-bold ${type === 'revenue' ? 'text-emerald-600' : 'text-rose-600'}`}
            >
              {type === 'revenue' ? '+' : '-'}
              {formatCurrency(sum)}
            </span>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" size="sm">
                  Excluir
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Confirmar</AlertDialogTitle>
                  <AlertDialogDescription>Excluir {selIds.size} registros?</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction onClick={handleBulk} className="bg-rose-600">
                    Sim
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        )}
      </div>

      <div className="hidden md:block rounded-md border bg-white dark:bg-slate-900 shadow-sm">
        <Table>
          <TableHeader className="bg-slate-50 dark:bg-slate-800/50">
            <TableRow>
              <TableHead className="w-[40px] px-4">
                <Checkbox
                  checked={allSel ? true : selIds.size > 0 ? 'indeterminate' : false}
                  onCheckedChange={toggleAll}
                />
              </TableHead>
              <TableHead>Data</TableHead>
              <TableHead>Descrição</TableHead>
              {type === 'expense' && <TableHead>Fornecedor / Pagto</TableHead>}
              {type === 'revenue' && <TableHead>Origem</TableHead>}
              <TableHead className="text-right">Valor</TableHead>
              <TableHead className="text-right w-[100px]" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((tx) => (
              <TableRow key={tx.id} className={selIds.has(tx.id) ? 'bg-primary/5' : ''}>
                <TableCell className="px-4">
                  <Checkbox
                    checked={selIds.has(tx.id)}
                    onCheckedChange={(c) => toggleOne(tx.id, !!c)}
                  />
                </TableCell>
                <TableCell>{formatDate(tx.date)}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    {tx.parentId && <Lock className="h-3.5 w-3.5 text-rose-500 shrink-0" />}
                    {tx.description}
                  </div>
                </TableCell>
                {type === 'expense' && (
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {tx.supplier ? <Badge variant="outline">{tx.supplier}</Badge> : '-'}
                      {tx.origin && (
                        <Badge variant="secondary" className="text-[10px]">
                          {tx.origin}
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                )}
                {type === 'revenue' && (
                  <TableCell>
                    {tx.origin ? <Badge variant="outline">{tx.origin}</Badge> : '-'}
                  </TableCell>
                )}
                <TableCell
                  className={`text-right font-semibold ${tx.type === 'revenue' ? 'text-emerald-600' : 'text-rose-600'}`}
                >
                  {tx.type === 'revenue' ? '+' : '-'}
                  {formatCurrency(tx.amount)}
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(tx)}>
                      <Edit className="h-4 w-4 text-slate-400" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDel(tx.id)}>
                      <Trash2 className="h-4 w-4 text-slate-400" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8">
                  Nenhum registro.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="grid gap-3 md:hidden">
        {filtered.map((tx) => (
          <div
            key={tx.id}
            className={`bg-white dark:bg-slate-900 p-4 rounded-lg border shadow-sm flex items-center justify-between ${selIds.has(tx.id) ? 'border-primary ring-1' : ''}`}
          >
            <div className="flex items-start gap-3 w-full">
              <Checkbox
                checked={selIds.has(tx.id)}
                onCheckedChange={(c) => toggleOne(tx.id, !!c)}
              />
              <div className="flex-1 min-w-0 pr-2">
                <div className="flex items-center gap-1.5">
                  {tx.parentId && <Lock className="h-3 w-3 text-rose-500 shrink-0" />}
                  <p className="font-medium text-sm truncate">{tx.description}</p>
                </div>
                <div className="flex flex-wrap gap-2 mt-1">
                  <span className="text-xs text-slate-500">{formatDate(tx.date)}</span>
                  {type === 'expense' && tx.supplier && (
                    <Badge variant="outline" className="text-[10px] h-4">
                      {tx.supplier}
                    </Badge>
                  )}
                  {type === 'expense' && tx.origin && (
                    <Badge variant="secondary" className="text-[10px] h-4">
                      {tx.origin}
                    </Badge>
                  )}
                  {type === 'revenue' && tx.origin && (
                    <Badge variant="outline" className="text-[10px] h-4">
                      {tx.origin}
                    </Badge>
                  )}
                </div>
              </div>
            </div>
            <div className="flex flex-col items-end gap-2 flex-shrink-0">
              <span
                className={`font-bold ${tx.type === 'revenue' ? 'text-emerald-600' : 'text-rose-600'}`}
              >
                {tx.type === 'revenue' ? '+' : '-'}
                {formatCurrency(tx.amount)}
              </span>
              <div className="flex gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleEdit(tx)}
                  className="h-6 w-6"
                >
                  <Edit className="h-3 w-3" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDel(tx.id)}
                  className="h-6 w-6"
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="text-center py-8 text-sm border border-dashed rounded-lg bg-slate-50/50 dark:bg-slate-900/30">
            Nenhum registro encontrado.
          </div>
        )}
      </div>

      <Dialog open={!!editingTx} onOpenChange={(o) => !o && setEditingTx(null)}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className={type === 'revenue' ? 'text-emerald-700' : 'text-rose-700'}>
              Editar {type === 'revenue' ? 'Recebimento' : 'Despesa'}
            </DialogTitle>
          </DialogHeader>
          {editingTx && (
            <EditTransactionForm transaction={editingTx} onSuccess={() => setEditingTx(null)} />
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={restrictedModalOpen} onOpenChange={setRestrictedModalOpen}>
        <AlertDialogContent className="border-rose-500 max-w-md bg-rose-50/50 dark:bg-rose-950/20">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-rose-600 dark:text-rose-500 flex items-center gap-2">
              <ShieldAlert className="h-5 w-5" />
              Ação Bloqueada
            </AlertDialogTitle>
            <AlertDialogDescription className="text-slate-700 dark:text-slate-300 font-medium text-base mt-2">
              Essa transação só pode ser modificada na tela do escritório
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-rose-600 text-white hover:bg-rose-700 hover:text-white border-0 shadow-sm transition-colors">
              Entendi
            </AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
