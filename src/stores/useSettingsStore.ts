import React, { createContext, useContext, useState, ReactNode } from 'react'
import { Unit, AppUser } from '@/types'
import { useToast } from '@/hooks/use-toast'

// Start with a clean slate, only keeping the initial primary administrator
const INITIAL_USERS: AppUser[] = [
  { id: '1', name: 'Administrador', email: 'admin@grupojcln.com', role: 'Administrador' },
]

interface SettingsStore {
  units: Unit[]
  users: AppUser[]
  appLogo: string | null
  setAppLogo: (logo: string | null) => void
  addUnit: (unit: Omit<Unit, 'id'>) => void
  updateUnit: (id: string, unit: Partial<Unit>) => void
  deleteUnit: (id: string) => void
  addUser: (user: Omit<AppUser, 'id'>) => void
  updateUser: (id: string, user: Partial<AppUser>) => void
  deleteUser: (id: string) => void
}

const SettingsContext = createContext<SettingsStore | undefined>(undefined)

export const SettingsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { toast } = useToast()

  const [units, setUnits] = useState<Unit[]>(() => {
    try {
      const saved = localStorage.getItem('jcln_units')
      return saved ? JSON.parse(saved) : []
    } catch (e) {
      return []
    }
  })

  const [users, setUsers] = useState<AppUser[]>(() => {
    try {
      const saved = localStorage.getItem('jcln_users')
      return saved ? JSON.parse(saved) : INITIAL_USERS
    } catch (e) {
      return INITIAL_USERS
    }
  })

  const [appLogo, setAppLogoState] = useState<string | null>(() => {
    try {
      const saved = localStorage.getItem('jcln_app_logo')
      return saved ? JSON.parse(saved) : null
    } catch (e) {
      return null
    }
  })

  const safeSetLocalStorage = (key: string, value: any, onSuccess: () => void) => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
      onSuccess()
    } catch (error) {
      if (
        error instanceof DOMException &&
        (error.name === 'QuotaExceededError' || error.name === 'NS_ERROR_DOM_QUOTA_REACHED')
      ) {
        toast({
          title: 'Limite de Armazenamento Excedido',
          description:
            'Não foi possível salvar as alterações. O espaço do navegador está cheio. Tente usar logomarcas menores.',
          variant: 'destructive',
        })
      } else {
        toast({
          title: 'Erro ao salvar',
          description: 'Ocorreu um erro inesperado ao tentar salvar as configurações.',
          variant: 'destructive',
        })
      }
    }
  }

  const setAppLogo = (logo: string | null) => {
    safeSetLocalStorage('jcln_app_logo', logo, () => setAppLogoState(logo))
  }

  const addUnit = (unit: Omit<Unit, 'id'>) => {
    const newUnit = { ...unit, id: `unit-${Date.now()}` }
    const nextUnits = [...units, newUnit]
    safeSetLocalStorage('jcln_units', nextUnits, () => setUnits(nextUnits))
  }

  const updateUnit = (id: string, data: Partial<Unit>) => {
    const nextUnits = units.map((u) => (u.id === id ? { ...u, ...data } : u))
    safeSetLocalStorage('jcln_units', nextUnits, () => setUnits(nextUnits))
  }

  const deleteUnit = (id: string) => {
    const nextUnits = units.filter((u) => u.id !== id)
    safeSetLocalStorage('jcln_units', nextUnits, () => setUnits(nextUnits))
  }

  const addUser = (user: Omit<AppUser, 'id'>) => {
    const nextUsers = [...users, { ...user, id: Date.now().toString() }]
    safeSetLocalStorage('jcln_users', nextUsers, () => setUsers(nextUsers))
  }

  const updateUser = (id: string, data: Partial<AppUser>) => {
    const nextUsers = users.map((u) => (u.id === id ? { ...u, ...data } : u))
    safeSetLocalStorage('jcln_users', nextUsers, () => setUsers(nextUsers))
  }

  const deleteUser = (id: string) => {
    const nextUsers = users.filter((u) => u.id !== id)
    safeSetLocalStorage('jcln_users', nextUsers, () => setUsers(nextUsers))
  }

  return React.createElement(
    SettingsContext.Provider,
    {
      value: {
        units,
        users,
        appLogo,
        setAppLogo,
        addUnit,
        updateUnit,
        deleteUnit,
        addUser,
        updateUser,
        deleteUser,
      },
    },
    children,
  )
}

export default function useSettingsStore() {
  const context = useContext(SettingsContext)
  if (!context) throw new Error('useSettingsStore must be used within SettingsProvider')
  return context
}
