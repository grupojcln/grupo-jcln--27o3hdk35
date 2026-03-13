import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { Unit, AppUser } from '@/types'
import { UNITS as INITIAL_UNITS } from '@/lib/constants'

const INITIAL_USERS: AppUser[] = [
  { id: '1', name: 'Gestor JCLN', email: 'admin@grupojcln.com', role: 'Administrador' },
  { id: '2', name: 'Operador Padrão', email: 'operador@grupojcln.com', role: 'Operador' },
]

interface SettingsStore {
  units: Unit[]
  users: AppUser[]
  addUnit: (unit: Omit<Unit, 'id'>) => void
  updateUnit: (id: string, unit: Partial<Unit>) => void
  deleteUnit: (id: string) => void
  addUser: (user: Omit<AppUser, 'id'>) => void
  updateUser: (id: string, user: Partial<AppUser>) => void
  deleteUser: (id: string) => void
}

const SettingsContext = createContext<SettingsStore | undefined>(undefined)

export const SettingsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [units, setUnits] = useState<Unit[]>(() => {
    const saved = localStorage.getItem('jcln_units')
    return saved ? JSON.parse(saved) : INITIAL_UNITS
  })

  const [users, setUsers] = useState<AppUser[]>(() => {
    const saved = localStorage.getItem('jcln_users')
    return saved ? JSON.parse(saved) : INITIAL_USERS
  })

  useEffect(() => {
    localStorage.setItem('jcln_units', JSON.stringify(units))
  }, [units])

  useEffect(() => {
    localStorage.setItem('jcln_users', JSON.stringify(users))
  }, [users])

  const addUnit = (unit: Omit<Unit, 'id'>) => {
    const newUnit = { ...unit, id: `unit-${Date.now()}` }
    setUnits([...units, newUnit])
  }

  const updateUnit = (id: string, data: Partial<Unit>) => {
    setUnits(units.map((u) => (u.id === id ? { ...u, ...data } : u)))
  }

  const deleteUnit = (id: string) => {
    setUnits(units.filter((u) => u.id !== id))
  }

  const addUser = (user: Omit<AppUser, 'id'>) => {
    setUsers([...users, { ...user, id: Date.now().toString() }])
  }

  const updateUser = (id: string, data: Partial<AppUser>) => {
    setUsers(users.map((u) => (u.id === id ? { ...u, ...data } : u)))
  }

  const deleteUser = (id: string) => {
    setUsers(users.filter((u) => u.id !== id))
  }

  return React.createElement(
    SettingsContext.Provider,
    { value: { units, users, addUnit, updateUnit, deleteUnit, addUser, updateUser, deleteUser } },
    children,
  )
}

export default function useSettingsStore() {
  const context = useContext(SettingsContext)
  if (!context) throw new Error('useSettingsStore must be used within SettingsProvider')
  return context
}
