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

interface Props {
  transactions: Transaction[]
  type: 'revenue' | 'expense'
}

export function TransactionTable({ transactions, type }: Props) {
  const { deleteTransaction, deleteTransactions } = useFinanceStore()
  const { addLog } = useLogStore()
  const { user } = useAuthStore()
  const { toast } = useToast()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())

  const filtered = transactions.filter(
    (tx) =>
      tx.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (tx.supplier && tx.supplier.toLowerCase().includes(searchTerm.toLowerCase())) ||
      tx.amount.toString().includes(searchTerm),
  )

  const handleDelete = (id: string) => {
    const tx = transactions.find((t) => t.id === id)
    if (confirm('Tem certeza que deseja excluir este registro?')) {
      deleteTransaction(id)
      if (user && tx) {
        addLog({
          userId: user.id,
          userName: user.name,
          action: 'delete',
          description: `Transação Deletada: ${tx.description} no valor de ${formatCurrency(tx.amount)}`,
        })
      }
      setSelectedIds((prev) => {
        const next = new Set(prev)
        next.delete(id)
        return next
      })
      toast({ title: 'Excluído', description: 'Registro removido com sucesso.' })
    }
  }

  const handleBulkDelete = () => {
    deleteTransactions(Array.from(selectedIds))
    if (user) {
      addLog({
        userId: user.id,
        userName: user.name,
        action: 'delete',
        description: `Exclusão em Lote: ${selectedIds.size} transações removidas, totalizando ${formatCurrency(selectedSum)}`,
      })
    }
    setSelectedIds(new Set())
    toast({ title: 'Excluídos', description: 'Registros selecionados removidos com sucesso.' })
  }

  const handleToggleAll = (checked: boolean | 'indeterminate') => {
    const newSelected = new Set(selectedIds)
    if (checked === true) {
      filtered.forEach((tx) => newSelected.add(tx.id))
    } else {
      filtered.forEach((tx) => newSelected.delete(tx.id))
    }
    setSelectedIds(newSelected)
  }

  const handleToggleIndividual = (id: string, checked: boolean) => {
    const newSelected = new Set(selectedIds)
    if (checked) {
      newSelected.add(id)
    } else {
      newSelected.delete(id)
    }
    setSelectedIds(newSelected)
  }

  const selectedFilteredIds = filtered.filter((tx) => selectedIds.has(tx.id)).map((tx) => tx.id)
  const allFilteredSelected = filtered.length > 0 && selectedFilteredIds.length === filtered.length
  const someFilteredSelected = selectedFilteredIds.length > 0 && !allFilteredSelected

  const selectedSum = Array.from(selectedIds).reduce((acc, id) => {
    const tx = transactions.find((t) => t.id === id)
    return acc + (tx ? tx.amount : 0)
  }, 0)

  return (
    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <Input
          placeholder="Buscar registro..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-xs bg-white dark:bg-slate-900"
        />

        {selectedIds.size > 0 && (
          <div className="flex items-center justify-between sm:justify-end gap-4 bg-slate-50 dark:bg-slate-800/80 p-2 px-3 rounded-md border shadow-sm w-full sm:w-auto animate-in fade-in zoom-in-95">
            <div className="text-sm flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
              <span className="text-slate-500 font-medium">{selectedIds.size} selecionados</span>
              <span
                className={`font-bold ${type === 'revenue' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}
              >
                {type === 'revenue' ? '+' : '-'} {formatCurrency(selectedSum)}
              </span>
            </div>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" size="sm" className="h-8 shadow-sm">
                  <Trash2 className="w-4 h-4 mr-2" />
                  Excluir
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Confirmar exclusão em lote</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to delete the {selectedIds.size} selected transactions?
                    Esta ação não pode ser desfeita.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleBulkDelete}
                    className="bg-rose-600 hover:bg-rose-700 text-white"
                  >
                    Sim, excluir selecionados
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block rounded-md border bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
        <Table>
          <TableHeader className="bg-slate-50 dark:bg-slate-800/50">
            <TableRow>
              <TableHead className="w-[40px] px-4">
                <Checkbox
                  checked={
                    allFilteredSelected ? true : someFilteredSelected ? 'indeterminate' : false
                  }
                  onCheckedChange={handleToggleAll}
                  aria-label="Selecionar todos"
                />
              </TableHead>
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
                  colSpan={type === 'expense' ? 6 : 5}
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
                  className={`transition-colors ${selectedIds.has(tx.id) ? 'bg-primary/5 hover:bg-primary/10 dark:bg-primary/10 dark:hover:bg-primary/20' : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'}`}
                >
                  <TableCell className="px-4">
                    <Checkbox
                      checked={selectedIds.has(tx.id)}
                      onCheckedChange={(checked) => handleToggleIndividual(tx.id, !!checked)}
                      aria-label={`Selecionar ${tx.description}`}
                    />
                  </TableCell>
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
        {filtered.length > 0 && (
          <div className="flex items-center px-1 mb-1">
            <div className="flex items-center gap-2">
              <Checkbox
                id="select-all-mobile"
                checked={
                  allFilteredSelected ? true : someFilteredSelected ? 'indeterminate' : false
                }
                onCheckedChange={handleToggleAll}
              />
              <label
                htmlFor="select-all-mobile"
                className="text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Selecionar todos
              </label>
            </div>
          </div>
        )}
        {filtered.map((tx) => (
          <div
            key={tx.id}
            className={`bg-white dark:bg-slate-900 p-4 rounded-lg border shadow-sm flex items-center justify-between transition-colors ${
              selectedIds.has(tx.id)
                ? 'border-primary ring-1 ring-primary/20 bg-primary/5 dark:bg-primary/10'
                : ''
            }`}
          >
            <div className="flex items-start gap-3 w-full">
              <div className="pt-1 flex-shrink-0">
                <Checkbox
                  checked={selectedIds.has(tx.id)}
                  onCheckedChange={(checked) => handleToggleIndividual(tx.id, !!checked)}
                />
              </div>
              <div
                className={`mt-1 p-2 rounded-full flex-shrink-0 ${tx.type === 'revenue' ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}
              >
                {tx.type === 'revenue' ? (
                  <ArrowUpRight className="w-4 h-4" />
                ) : (
                  <ArrowDownRight className="w-4 h-4" />
                )}
              </div>
              <div className="flex-1 min-w-0 pr-2">
                <p className="font-medium text-slate-800 dark:text-slate-200 text-sm leading-tight truncate">
                  {tx.description}
                </p>
                <div className="flex flex-wrap items-center gap-2 mt-1">
                  <span className="text-xs text-slate-500">{formatDate(tx.date)}</span>
                  {type === 'expense' && tx.supplier && (
                    <Badge
                      variant="outline"
                      className="text-[10px] px-1.5 py-0 h-4 bg-slate-50 text-slate-600 dark:bg-slate-800/50 dark:text-slate-300 font-normal truncate max-w-[100px]"
                    >
                      {tx.supplier}
                    </Badge>
                  )}
                </div>
              </div>
            </div>
            <div className="flex flex-col items-end gap-2 flex-shrink-0">
              <span
                className={`font-bold whitespace-nowrap ${tx.type === 'revenue' ? 'text-emerald-600' : 'text-rose-600'}`}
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
