import { Transaction } from '@/types'
import { UNITS } from './constants'

const generateMockData = (): Transaction[] => {
  const transactions: Transaction[] = []
  const today = new Date()

  UNITS.forEach((unit) => {
    // Generate data for the last 7 days
    for (let i = 0; i < 7; i++) {
      const date = new Date(today)
      date.setDate(today.getDate() - i)
      const dateStr = date.toISOString()

      // Daily Revenue (Except office which has mostly expenses)
      if (unit.id !== 'office') {
        transactions.push({
          id: `rev-${unit.id}-${i}`,
          unitId: unit.id,
          type: 'revenue',
          amount: Math.floor(Math.random() * 5000) + 2000, // 2000 to 7000
          date: dateStr,
          description: `Máquina PagBank - ${Math.floor(Math.random() * 9000) + 1000}`,
          createdAt: new Date().toISOString(),
        })
      }

      // Daily Expenses
      const numExpenses = Math.floor(Math.random() * 3) + 1
      for (let e = 0; e < numExpenses; e++) {
        const isOffice = unit.id === 'office'
        const amount = isOffice
          ? Math.floor(Math.random() * 3000) + 500
          : Math.floor(Math.random() * 1500) + 100

        transactions.push({
          id: `exp-${unit.id}-${i}-${e}`,
          unitId: unit.id,
          type: 'expense',
          amount,
          date: dateStr,
          description: isOffice ? 'Pagamento Fornecedor Geral' : 'Insumos Locais',
          supplier: isOffice ? 'Distribuidora JCLN' : 'Mercado Atacadão',
          createdAt: new Date().toISOString(),
        })
      }
    }
  })

  return transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
}

export const initialTransactions = generateMockData()
