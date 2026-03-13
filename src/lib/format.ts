export const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value)
}

export const formatDate = (dateValue: string | Date): string => {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(dateValue))
}

export const cnStatus = (amount: number, type: 'revenue' | 'expense' | 'balance') => {
  if (type === 'revenue') return 'text-emerald-600 dark:text-emerald-400'
  if (type === 'expense') return 'text-rose-600 dark:text-rose-400'
  if (amount > 0) return 'text-emerald-600 dark:text-emerald-400'
  if (amount < 0) return 'text-rose-600 dark:text-rose-400'
  return 'text-slate-600 dark:text-slate-400'
}
