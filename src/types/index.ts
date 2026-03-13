export type TransactionType = 'revenue' | 'expense'

export interface Transaction {
  id: string
  unitId: string
  type: TransactionType
  amount: number
  date: string
  description: string
  supplier?: string
  origin?: string
  createdAt: string
  parentId?: string
}

export interface Unit {
  id: string
  name: string
  shortName: string
  color: string
  logo_url: string
  logo_versao: string
  weight?: number
}

export interface UnitStats {
  balance: number
  revenue: number
  expenses: number
  revenueToday: number
  expensesToday: number
}

export interface GroupStats {
  totalBalance: number
  totalRevenue: number
  totalExpenses: number
}

export type UserStatus = 'active' | 'pending' | 'rejected'

export interface AppUser {
  id: string
  name: string
  email: string
  password?: string
  role: string
  status?: UserStatus
  createdAt?: string
}

export interface Contact {
  id: string
  name: string
}

export type LogAction = 'create' | 'update' | 'delete'

export interface SystemLog {
  id: string
  userId: string
  userName: string
  action: LogAction
  description: string
  createdAt: string
}
