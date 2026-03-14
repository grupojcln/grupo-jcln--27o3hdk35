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
import { supabase } from '@/lib/supabase/client'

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

  const silentFetch = async () => {
    const { data, error } = await supabase
      .from('transactions' as any)
      .select('*')
      .order('date', { ascending: false })

    if (error) throw new Error(error.message)

    if (data) {
      const mapped: Transaction[] = data.map((d) => ({
        id: d.id,
        unitId: d.unit_id,
        type: d.type,
        amount: Number(d.amount),
        date: d.date,
        description: d.description,
        supplier: d.supplier,
        origin: d.origin,
        parentId: d.parent_id,
        createdAt: d.created_at,
      }))
      transactionsRef.current = mapped
      setTransactions(mapped)
      await mockCloud.setTransactions(mapped)
    }
  }

  const fetchData = useCallback(async () => {
    setIsLoading(true)
    try {
      await silentFetch()
      setIsLoading(false)
      return
    } catch (e) {
      console.error('Failed to fetch transactions from Supabase', e)
    }

    const mockData = await mockCloud.getTransactions()
    transactionsRef.current = mockData
    setTransactions(mockData)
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
    const id =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : Math.random().toString(36).substr(2, 9)

    const payload = {
      id,
      unit_id: tx.unitId,
      type: tx.type,
      amount: tx.amount,
      date: tx.date,
      description: tx.description,
      supplier: tx.supplier || null,
      origin: tx.origin || null,
      parent_id: tx.parentId || null,
    }

    const { data, error } = await supabase
      .from('transactions' as any)
      .insert([payload])
      .select()
      .single()
    if (error) throw new Error(error.message)

    try {
      await silentFetch()
    } catch {
      const newTx: Transaction = {
        ...tx,
        id: data.id,
        createdAt: data.created_at,
      }
      const next = [newTx, ...transactionsRef.current]
      transactionsRef.current = next
      setTransactions(next)
      await mockCloud.setTransactions(next)
    }
    return data.id
  }

  const addTransactions = async (
    txs: (Omit<Transaction, 'id' | 'createdAt'> & { id?: string })[],
  ): Promise<string[]> => {
    const payload = txs.map((tx) => ({
      id:
        tx.id ||
        (typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : Math.random().toString(36).substr(2, 9)),
      unit_id: tx.unitId,
      type: tx.type,
      amount: tx.amount,
      date: tx.date,
      description: tx.description,
      supplier: tx.supplier || null,
      origin: tx.origin || null,
      parent_id: tx.parentId || null,
    }))

    const { data, error } = await supabase
      .from('transactions' as any)
      .insert(payload)
      .select()
    if (error) throw new Error(error.message)

    try {
      await silentFetch()
    } catch {
      if (data) {
        const newTxs = data.map((d: any) => ({
          id: d.id,
          unitId: d.unit_id,
          type: d.type,
          amount: Number(d.amount),
          date: d.date,
          description: d.description,
          supplier: d.supplier,
          origin: d.origin,
          parentId: d.parent_id,
          createdAt: d.created_at,
        }))
        const next = [...newTxs, ...transactionsRef.current]
        transactionsRef.current = next
        setTransactions(next)
        await mockCloud.setTransactions(next)
      }
    }
    return data ? data.map((d: any) => d.id) : []
  }

  const updateTransaction = async (
    id: string,
    data: Partial<Omit<Transaction, 'id' | 'createdAt' | 'unitId' | 'type'>>,
  ) => {
    const payload: any = {}
    if (data.amount !== undefined) payload.amount = data.amount
    if (data.date !== undefined) payload.date = data.date
    if (data.description !== undefined) payload.description = data.description
    if (data.supplier !== undefined) payload.supplier = data.supplier
    if (data.origin !== undefined) payload.origin = data.origin

    const { error } = await supabase
      .from('transactions' as any)
      .update(payload)
      .eq('id', id)
    if (error) throw new Error(error.message)

    try {
      await silentFetch()
    } catch {
      const next = transactionsRef.current.map((t) => {
        if (t.id === id) return { ...t, ...data }
        return t
      })
      transactionsRef.current = next
      setTransactions(next)
      await mockCloud.setTransactions(next)
    }
  }

  const deleteTransaction = async (id: string) => {
    const { error } = await supabase
      .from('transactions' as any)
      .delete()
      .in('id', [id])
    if (error) throw new Error(error.message)

    await supabase
      .from('transactions' as any)
      .delete()
      .eq('parent_id', id)

    try {
      await silentFetch()
    } catch {
      const next = transactionsRef.current.filter((t) => t.id !== id && t.parentId !== id)
      transactionsRef.current = next
      setTransactions(next)
      await mockCloud.setTransactions(next)
    }
  }

  const deleteTransactions = async (ids: string[]) => {
    const { error } = await supabase
      .from('transactions' as any)
      .delete()
      .in('id', ids)
    if (error) throw new Error(error.message)

    await supabase
      .from('transactions' as any)
      .delete()
      .in('parent_id', ids)

    try {
      await silentFetch()
    } catch {
      const next = transactionsRef.current.filter(
        (t) => !ids.includes(t.id) && (!t.parentId || !ids.includes(t.parentId)),
      )
      transactionsRef.current = next
      setTransactions(next)
      await mockCloud.setTransactions(next)
    }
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
