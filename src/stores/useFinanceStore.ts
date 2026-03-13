import React, {
  createContext,
  useContext,
  useState,
  useMemo,
  ReactNode,
  useEffect,
  useCallback,
  useRef,
} from 'react'
import { Transaction, UnitStats, GroupStats } from '@/types'
import { mockCloud } from '@/lib/mockCloud'

interface FinanceStore {
  transactions: Transaction[]
  isLoading: boolean
  fetchData: () => Promise<void>
  addTransaction: (tx: Omit<Transaction, 'id' | 'createdAt'>) => Promise<string>
  addTransactions: (
    txs: (Omit<Transaction, 'id' | 'createdAt'> & { id?: string })[],
  ) => Promise<string[]>
  updateTransaction: (
    id: string,
    data: Partial<Omit<Transaction, 'id' | 'createdAt' | 'unitId' | 'type'>>,
  ) => Promise<void>
  deleteTransaction: (id: string) => Promise<void>
  deleteTransactions: (ids: string[]) => Promise<void>
  getUnitStats: (unitId: string, monthYear?: string) => UnitStats
  groupStats: GroupStats
}

const FinanceContext = createContext<FinanceStore | undefined>(undefined)

export const FinanceProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const transactionsRef = useRef<Transaction[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const fetchData = useCallback(async () => {
    setIsLoading(true)
    const data = await mockCloud.getTransactions()
    transactionsRef.current = data
    setTransactions(data)
    setIsLoading(false)
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  useEffect(() => {
    const unsub = mockCloud.subscribe((key) => {
      if (key === 'transactions') {
        mockCloud.getTransactions().then((data) => {
          transactionsRef.current = data
          setTransactions(data)
        })
      }
    })
    return unsub
  }, [])

  const addTransaction = async (tx: Omit<Transaction, 'id' | 'createdAt'>): Promise<string> => {
    const id = Math.random().toString(36).substr(2, 9)
    const newTx: Transaction = {
      ...tx,
      id,
      createdAt: new Date().toISOString(),
    }
    const next = [newTx, ...transactionsRef.current]
    transactionsRef.current = next
    setTransactions(next)
    await mockCloud.setTransactions(next)
    return id
  }

  const addTransactions = async (
    txs: (Omit<Transaction, 'id' | 'createdAt'> & { id?: string })[],
  ): Promise<string[]> => {
    const newTxs = txs.map((tx) => ({
      ...tx,
      id: tx.id || Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
    })) as Transaction[]

    const next = [...newTxs, ...transactionsRef.current]
    transactionsRef.current = next
    setTransactions(next)
    await mockCloud.setTransactions(next)
    return newTxs.map((t) => t.id)
  }

  const updateTransaction = async (
    id: string,
    data: Partial<Omit<Transaction, 'id' | 'createdAt' | 'unitId' | 'type'>>,
  ) => {
    const mainTx = transactionsRef.current.find((mt) => mt.id === id)
    const next = transactionsRef.current.map((t) => {
      if (t.id === id) {
        return { ...t, ...data }
      }
      if (t.parentId === id) {
        const childData = { ...data }
        if (data.amount !== undefined && mainTx && mainTx.amount > 0) {
          const ratio = t.amount / mainTx.amount
          childData.amount = data.amount * ratio
        }
        return { ...t, ...childData }
      }
      return t
    })
    transactionsRef.current = next
    setTransactions(next)
    await mockCloud.setTransactions(next)
  }

  const deleteTransaction = async (id: string) => {
    const next = transactionsRef.current.filter((t) => t.id !== id && t.parentId !== id)
    transactionsRef.current = next
    setTransactions(next)
    await mockCloud.setTransactions(next)
  }

  const deleteTransactions = async (ids: string[]) => {
    const next = transactionsRef.current.filter(
      (t) => !ids.includes(t.id) && (!t.parentId || !ids.includes(t.parentId)),
    )
    transactionsRef.current = next
    setTransactions(next)
    await mockCloud.setTransactions(next)
  }

  const getUnitStats = useCallback(
    (unitId: string, monthYear?: string): UnitStats => {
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
    },
    [transactions],
  )

  const groupStats = useMemo(() => {
    return transactions.reduce(
      (acc, tx) => {
        if (tx.parentId) return acc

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
        isLoading,
        fetchData,
        addTransaction,
        addTransactions,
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
  if (!context) throw new Error('useFinanceStore must be used within FinanceProvider')
  return context
}
