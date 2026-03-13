import { useParams, Navigate } from 'react-router-dom'
import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { PlusCircle, MinusCircle, Wallet, TrendingUp, TrendingDown } from 'lucide-react'
import { UNITS } from '@/lib/constants'
import useFinanceStore from '@/stores/useFinanceStore'
import { formatCurrency } from '@/lib/format'
import { AddTransactionForm } from '@/components/unit/AddTransactionForm'
import { TransactionTable } from '@/components/unit/TransactionTable'

export default function UnitPage() {
  const { id } = useParams<{ id: string }>()
  const unit = UNITS.find((u) => u.id === id)
  const { getUnitStats, transactions } = useFinanceStore()

  const [revenueOpen, setRevenueOpen] = useState(false)
  const [expenseOpen, setExpenseOpen] = useState(false)

  if (!unit) return <Navigate to="/" replace />

  const stats = getUnitStats(unit.id)
  const unitTransactions = transactions.filter((t) => t.unitId === unit.id)

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <div className={`w-4 h-4 rounded-full ${unit.color}`} />
            {unit.name}
          </h2>
          <p className="text-muted-foreground text-sm mt-1">Gestão financeira da unidade</p>
        </div>

        <div className="flex w-full sm:w-auto gap-2">
          <Dialog open={revenueOpen} onOpenChange={setRevenueOpen}>
            <DialogTrigger asChild>
              <Button className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm">
                <PlusCircle className="w-4 h-4 mr-2" />
                Nova Entrada
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle className="text-emerald-700">
                  Registrar Entrada - {unit.shortName}
                </DialogTitle>
              </DialogHeader>
              <AddTransactionForm
                unitId={unit.id}
                type="revenue"
                onSuccess={() => setRevenueOpen(false)}
              />
            </DialogContent>
          </Dialog>

          <Dialog open={expenseOpen} onOpenChange={setExpenseOpen}>
            <DialogTrigger asChild>
              <Button
                variant="outline"
                className="flex-1 border-rose-200 text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:border-rose-900 dark:hover:bg-rose-950/30"
              >
                <MinusCircle className="w-4 h-4 mr-2" />
                Nova Saída
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle className="text-rose-700">
                  Registrar Saída - {unit.shortName}
                </DialogTitle>
              </DialogHeader>
              <AddTransactionForm
                unitId={unit.id}
                type="expense"
                onSuccess={() => setExpenseOpen(false)}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Saldo da Unidade</CardTitle>
            <Wallet
              className={`h-4 w-4 ${stats.balance >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}
            />
          </CardHeader>
          <CardContent>
            <div
              className={`text-2xl font-bold ${stats.balance >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}
            >
              {formatCurrency(stats.balance)}
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Total Faturado</CardTitle>
            <TrendingUp className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-800 dark:text-slate-200">
              {formatCurrency(stats.revenue)}
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Total de Despesas</CardTitle>
            <TrendingDown className="h-4 w-4 text-rose-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-800 dark:text-slate-200">
              {formatCurrency(stats.expenses)}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8">
        <h3 className="text-lg font-semibold mb-4 text-slate-800 dark:text-slate-100">
          Histórico de Transações
        </h3>
        <TransactionTable transactions={unitTransactions} />
      </div>
    </div>
  )
}
