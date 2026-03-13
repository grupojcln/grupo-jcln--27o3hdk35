import React, { createContext, useContext, useState, useMemo, ReactNode, useEffect } from 'react'
import { Transaction, UnitStats, GroupStats } from '@/types'
import { initialTransactions } from '@/lib/mockData'

interface FinanceStore {
  transactions: Transaction[]
  addTransaction: (tx: Omit<Transaction, 'id' | 'createdAt'>) => string
  updateTransaction: (
    id: string,
    data: Partial<Omit<Transaction, 'id' | 'createdAt' | 'unitId' | 'type'>>,
  ) => void
  deleteTransaction: (id: string) => void
  deleteTransactions: (ids: string[]) => void
  getUnitStats: (unitId: string, monthYear?: string) => UnitStats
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

  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'jcln_transactions' && e.newValue) {
        try {
          setTransactions(JSON.parse(e.newValue))
        } catch (err) {
          // Silent catch
        }
      }
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  const addTransaction = (tx: Omit<Transaction, 'id' | 'createdAt'>): string => {
    const id = Math.random().toString(36).substr(2, 9)
    const newTx: Transaction = {
      ...tx,
      id,
      createdAt: new Date().toISOString(),
    }
    setTransactions((prev) => [newTx, ...prev])
    return id
  }

  const updateTransaction = (
    id: string,
    data: Partial<Omit<Transaction, 'id' | 'createdAt' | 'unitId' | 'type'>>,
  ) => {
    setTransactions((prev) => {
      const mainTx = prev.find((t) => t.id === id)
      if (!mainTx) return prev

      return prev.map((t) => {
        if (t.id === id) {
          return { ...t, ...data }
        }
        if (t.parentId === id) {
          const childData = { ...data }
          if (data.amount !== undefined && mainTx.amount > 0) {
            const ratio = t.amount / mainTx.amount
            childData.amount = data.amount * ratio
          }
          return { ...t, ...childData }
        }
        return t
      })
    })
  }

  const deleteTransaction = (id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id && t.parentId !== id))
  }

  const deleteTransactions = (ids: string[]) => {
    setTransactions((prev) =>
      prev.filter((t) => !ids.includes(t.id) && (!t.parentId || !ids.includes(t.parentId))),
    )
  }

  const getUnitStats = (unitId: string, monthYear?: string): UnitStats => {
    const unitTxs = transactions.filter((t) => t.unitId === unitId)
    const today = new Date().toISOString().split('T')[0]

    return unitTxs.reduce(
      (acc, tx) => {
        const isToday = tx.date.startsWith(today)
        const isInFilter = monthYear ? tx.date.startsWith(monthYear) : true

        if (isInFilter) {
          if (tx.type === 'revenue') {
            acc.revenue += tx.amount
            acc.balance += tx.amount
          } else {
            acc.expenses += tx.amount
            acc.balance -= tx.amount
          }
        }

        if (isToday) {
          if (tx.type === 'revenue') acc.revenueToday += tx.amount
          else acc.expensesToday += tx.amount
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
        updateTransaction,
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
