import React, { createContext, useContext, useState, useMemo, ReactNode, useEffect } from 'react'
import { Transaction, UnitStats, GroupStats } from '@/types'
import { initialTransactions } from '@/lib/mockData'

interface FinanceStore {
  transactions: Transaction[]
  addTransaction: (tx: Omit<Transaction, 'id' | 'createdAt'>) => void
  deleteTransaction: (id: string) => void
  deleteTransactions: (ids: string[]) => void
  getUnitStats: (unitId: string) => UnitStats
  groupStats: GroupStats
}

const FinanceContext = createContext<FinanceStore | undefined>(undefined)

export const FinanceProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('jcln_transactions')
    if (saved) {
      try {
        return JSON.parse(saved)
      } catch (e) {
        return initialTransactions
      }
    }
    return initialTransactions
  })

  useEffect(() => {
    localStorage.setItem('jcln_transactions', JSON.stringify(transactions))
  }, [transactions])

  const addTransaction = (tx: Omit<Transaction, 'id' | 'createdAt'>) => {
    const newTx: Transaction = {
      ...tx,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
    }
    setTransactions((prev) => [newTx, ...prev])
  }

  const deleteTransaction = (id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id))
  }

  const deleteTransactions = (ids: string[]) => {
    setTransactions((prev) => prev.filter((t) => !ids.includes(t.id)))
  }

  const getUnitStats = (unitId: string): UnitStats => {
    const unitTxs = transactions.filter((t) => t.unitId === unitId)
    const today = new Date().toISOString().split('T')[0]

    return unitTxs.reduce(
      (acc, tx) => {
        const isToday = tx.date.startsWith(today)
        if (tx.type === 'revenue') {
          acc.revenue += tx.amount
          acc.balance += tx.amount
          if (isToday) acc.revenueToday += tx.amount
        } else {
          acc.expenses += tx.amount
          acc.balance -= tx.amount
          if (isToday) acc.expensesToday += tx.amount
        }
        return acc
      },
      { balance: 0, revenue: 0, expenses: 0, revenueToday: 0, expensesToday: 0 },
    )
  }

  const groupStats = useMemo(() => {
    return transactions.reduce(
      (acc, tx) => {
        if (tx.type === 'revenue') {
          acc.totalRevenue += tx.amount
          acc.totalBalance += tx.amount
        } else {
          acc.totalExpenses += tx.amount
          acc.totalBalance -= tx.amount
        }
        return acc
      },
      { totalBalance: 0, totalRevenue: 0, totalExpenses: 0 },
    )
  }, [transactions])

  return React.createElement(
    FinanceContext.Provider,
    {
      value: {
        transactions,
        addTransaction,
        deleteTransaction,
        deleteTransactions,
        getUnitStats,
        groupStats,
      },
    },
    children,
  )
}

export default function useFinanceStore() {
  const context = useContext(FinanceContext)
  if (!context) throw new Error('useFinanceStore must be used within a FinanceProvider')
  return context
}
