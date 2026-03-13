import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react'
import { Unit, AppUser, Contact } from '@/types'
import { useToast } from '@/hooks/use-toast'

const INITIAL_USERS: AppUser[] = [
  {
    id: 'admin-1',
    name: 'Cazuza Neto',
    email: 'Cazuzaneto@hotmail.com',
    password: 'C@zuz@8$',
    role: 'Administrador',
    status: 'active',
    createdAt: new Date().toISOString(),
  },
]

// HARDCODED UNITS - Used as initial and fallback state to guarantee data safety and exact configuration
const INITIAL_UNITS: Unit[] = [
  {
    id: 'unit-3',
    name: 'Rits Burgueria e Restô',
    shortName: 'Rits',
    color: '#f59e0b',
    logo: 'https://img.usecurling.com/i?q=burger&shape=fill&color=orange',
  },
  {
    id: 'unit-1',
    name: 'Açaí Com Chocolate',
    shortName: 'Açaí',
    color: '#8b5cf6',
    logo: 'https://img.usecurling.com/i?q=acai&shape=fill&color=violet',
  },
  {
    id: 'unit-2',
    name: 'Broiler Forno e Brasa',
    shortName: 'Broiler',
    color: '#ef4444',
    logo: 'https://img.usecurling.com/i?q=fire&shape=fill&color=red',
  },
  {
    id: 'unit-4',
    name: 'Tocantto Restaurante e Café',
    shortName: 'Tocantto',
    color: '#10b981',
    logo: 'https://img.usecurling.com/i?q=coffee&shape=fill&color=green',
  },
  {
    id: 'unit-5',
    name: 'Boteco Broiler',
    shortName: 'Boteco',
    color: '#3b82f6',
    logo: 'https://img.usecurling.com/i?q=beer&shape=fill&color=blue',
  },
  {
    id: 'unit-6',
    name: 'Escritório JCLN',
    shortName: 'Escritório',
    color: '#64748b',
    logo: 'https://img.usecurling.com/i?q=office&shape=fill&color=gray',
  },
]

interface SettingsStore {
  units: Unit[]
  users: AppUser[]
  contacts: Contact[]
  appLogo: string | null
  setAppLogo: (logo: string | null) => void
  addUnit: (unit: Omit<Unit, 'id'>) => void
  updateUnit: (id: string, unit: Partial<Unit>) => void
  deleteUnit: (id: string) => void
  reorderUnits: (startIndex: number, endIndex: number) => void
  addUser: (user: Omit<AppUser, 'id'>) => void
  updateUser: (id: string, user: Partial<AppUser>) => void
  deleteUser: (id: string) => void
  addContact: (contact: Omit<Contact, 'id'>) => void
  updateContact: (id: string, contact: Partial<Contact>) => void
  deleteContact: (id: string) => void
}

const SettingsContext = createContext<SettingsStore | undefined>(undefined)

export const SettingsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { toast } = useToast()

  const [units, setUnits] = useState<Unit[]>(() => {
    try {
      const saved = localStorage.getItem('jcln_units')
      if (saved) {
        const parsed = JSON.parse(saved) as Unit[]
        // Data Integrity Validation Step - Ensure units state is not overwritten or cleared by accident
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Migration step for old legacy names to ensure exact required names are respected
          // while preserving user custom order or uploaded logos
          let needsMigration = false
          const migrated = parsed.map((u) => {
            if (u.id === 'unit-3' && u.name === 'Hits') {
              needsMigration = true
              return { ...u, name: 'Rits Burgueria e Restô', shortName: 'Rits' }
            }
            if (u.id === 'unit-1' && u.name === 'Açaí') {
              needsMigration = true
              return { ...u, name: 'Açaí Com Chocolate', shortName: 'Açaí' }
            }
            if (u.id === 'unit-2' && u.name === 'Bróiler') {
              needsMigration = true
              return { ...u, name: 'Broiler Forno e Brasa', shortName: 'Broiler' }
            }
            if (u.id === 'unit-4' && u.name === 'Tocantto') {
              needsMigration = true
              return { ...u, name: 'Tocantto Restaurante e Café', shortName: 'Tocantto' }
            }
            if (u.id === 'unit-5' && u.name === 'Boteco') {
              needsMigration = true
              return { ...u, name: 'Boteco Broiler', shortName: 'Boteco' }
            }
            return u
          })

          if (needsMigration) {
            localStorage.setItem('jcln_units', JSON.stringify(migrated))
          }
          return migrated
        }
      }
      return INITIAL_UNITS
    } catch (e) {
      return INITIAL_UNITS
    }
  })

  const [users, setUsers] = useState<AppUser[]>(() => {
    try {
      const saved = localStorage.getItem('jcln_users')
      if (saved) return JSON.parse(saved)
      return INITIAL_USERS
    } catch (e) {
      return INITIAL_USERS
    }
  })

  const [contacts, setContacts] = useState<Contact[]>(() => {
    try {
      const saved = localStorage.getItem('jcln_contacts')
      return saved ? JSON.parse(saved) : []
    } catch (e) {
      return []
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

  useEffect(() => {
    if (!localStorage.getItem('jcln_units')) {
      localStorage.setItem('jcln_units', JSON.stringify(INITIAL_UNITS))
    }

    if (!localStorage.getItem('jcln_users')) {
      localStorage.setItem('jcln_users', JSON.stringify(INITIAL_USERS))
    }

    // Ensure master user is always present and fully active
    setUsers((prev) => {
      const masterEmail = 'cazuzaneto@hotmail.com'
      const master = prev.find((u) => u.email.toLowerCase() === masterEmail)

      if (!master) {
        const next = [...prev, INITIAL_USERS[0]]
        localStorage.setItem('jcln_users', JSON.stringify(next))
        return next
      } else if (
        master.status !== 'active' ||
        master.password !== 'C@zuz@8$' ||
        master.role !== 'Administrador'
      ) {
        const next = prev.map((u) =>
          u.email.toLowerCase() === masterEmail
            ? ({ ...u, status: 'active', password: 'C@zuz@8$', role: 'Administrador' } as AppUser)
            : u,
        )
        localStorage.setItem('jcln_users', JSON.stringify(next))
        return next
      }
      return prev
    })
  }, [])

  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      try {
        if (e.key === 'jcln_units' && e.newValue) setUnits(JSON.parse(e.newValue))
        if (e.key === 'jcln_users' && e.newValue) setUsers(JSON.parse(e.newValue))
        if (e.key === 'jcln_contacts' && e.newValue) setContacts(JSON.parse(e.newValue))
        if (e.key === 'jcln_app_logo') setAppLogoState(e.newValue ? JSON.parse(e.newValue) : null)
      } catch (err) {
        // Silent catch
      }
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  const safeSetLocalStorage = (key: string, value: any, onSuccess: () => void) => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
      onSuccess()
    } catch (error) {
      toast({
        title: 'Erro ao salvar',
        description:
          'Ocorreu um erro inesperado ao tentar salvar as configurações. O espaço pode estar cheio.',
        variant: 'destructive',
      })
    }
  }

  const setAppLogo = (logo: string | null) => {
    safeSetLocalStorage('jcln_app_logo', logo, () => setAppLogoState(logo))
  }

  const addUnit = (unit: Omit<Unit, 'id'>) => {
    const nextUnits = [...units, { ...unit, id: `unit-${Date.now()}` }]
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

  const reorderUnits = (startIndex: number, endIndex: number) => {
    const result = Array.from(units)
    const [removed] = result.splice(startIndex, 1)
    result.splice(endIndex, 0, removed)
    safeSetLocalStorage('jcln_units', result, () => setUnits(result))
  }

  const addUser = (user: Omit<AppUser, 'id'>) => {
    const nextUsers = [
      ...users,
      { ...user, id: Date.now().toString(), createdAt: user.createdAt || new Date().toISOString() },
    ]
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

  const addContact = (contact: Omit<Contact, 'id'>) => {
    const nextContacts = [...contacts, { ...contact, id: Date.now().toString() }]
    safeSetLocalStorage('jcln_contacts', nextContacts, () => setContacts(nextContacts))
  }

  const updateContact = (id: string, data: Partial<Contact>) => {
    const nextContacts = contacts.map((c) => (c.id === id ? { ...c, ...data } : c))
    safeSetLocalStorage('jcln_contacts', nextContacts, () => setContacts(nextContacts))
  }

  const deleteContact = (id: string) => {
    const nextContacts = contacts.filter((c) => c.id !== id)
    safeSetLocalStorage('jcln_contacts', nextContacts, () => setContacts(nextContacts))
  }

  return React.createElement(
    SettingsContext.Provider,
    {
      value: {
        units,
        users,
        contacts,
        appLogo,
        setAppLogo,
        addUnit,
        updateUnit,
        deleteUnit,
        reorderUnits,
        addUser,
        updateUser,
        deleteUser,
        addContact,
        updateContact,
        deleteContact,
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
