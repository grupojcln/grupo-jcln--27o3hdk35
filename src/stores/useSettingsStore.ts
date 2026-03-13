import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
  useEffect,
  useCallback,
} from 'react'
import { Unit, AppUser, Contact } from '@/types'
import { mockCloud } from '@/lib/mockCloud'
import {
  getUnits,
  createUnitApi,
  updateUnitApi,
  deleteUnitApi,
  updateUnitWeightsApi,
} from '@/services/units'

interface SettingsStore {
  units: Unit[]
  users: AppUser[]
  contacts: Contact[]
  appLogo: string | null
  isLoading: boolean
  fetchData: () => Promise<void>
  setAppLogo: (logo: string | null) => Promise<void>
  addUnit: (unit: Omit<Unit, 'id'>) => Promise<void>
  updateUnit: (id: string, unit: Partial<Unit>) => Promise<void>
  deleteUnit: (id: string) => Promise<void>
  reorderUnits: (startIndex: number, endIndex: number) => Promise<void>
  addUser: (user: Omit<AppUser, 'id'>) => Promise<void>
  updateUser: (id: string, user: Partial<AppUser>) => Promise<void>
  deleteUser: (id: string) => Promise<void>
  addContact: (contact: Omit<Contact, 'id'>) => Promise<void>
  updateContact: (id: string, contact: Partial<Contact>) => Promise<void>
  deleteContact: (id: string) => Promise<void>
}

const SettingsContext = createContext<SettingsStore | undefined>(undefined)

export const SettingsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [units, setUnits] = useState<Unit[]>([])
  const [users, setUsers] = useState<AppUser[]>([])
  const [contacts, setContacts] = useState<Contact[]>([])
  const [appLogo, setAppLogoState] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const fetchData = useCallback(async () => {
    setIsLoading(true)

    let fetchedUnits: Unit[] = []
    try {
      fetchedUnits = await getUnits()
      if (fetchedUnits.length === 0) {
        fetchedUnits = await mockCloud.getUnits()
      }
    } catch (e) {
      console.error('Failed to fetch units from API, falling back to local', e)
      fetchedUnits = await mockCloud.getUnits()
    }

    const [fetchedUsers, fetchedContacts, fetchedLogo] = await Promise.all([
      mockCloud.getUsers(),
      mockCloud.getContacts(),
      mockCloud.getAppLogo(),
    ])

    // Sort locally in case fallback was used
    fetchedUnits.sort((a, b) => (a.weight || 0) - (b.weight || 0))

    setUnits(fetchedUnits)
    setUsers(fetchedUsers)
    setContacts(fetchedContacts)
    setAppLogoState(fetchedLogo)
    setIsLoading(false)
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  useEffect(() => {
    const unsub = mockCloud.subscribe(async (key) => {
      if (key === 'units') {
        try {
          const dbUnits = await getUnits()
          setUnits(dbUnits.length > 0 ? dbUnits : await mockCloud.getUnits())
        } catch {
          mockCloud.getUnits().then(setUnits)
        }
      }
      if (key === 'users') mockCloud.getUsers().then(setUsers)
      if (key === 'contacts') mockCloud.getContacts().then(setContacts)
      if (key === 'appLogo') mockCloud.getAppLogo().then(setAppLogoState)
    })
    return unsub
  }, [])

  const setAppLogo = async (logo: string | null) => {
    setAppLogoState(logo)
    await mockCloud.setAppLogo(logo)
  }

  const addUnit = async (unit: Omit<Unit, 'id'>) => {
    const unitWithWeight = { ...unit, weight: units.length }
    try {
      const newUnit = await createUnitApi(unitWithWeight)
      const next = [...units, newUnit]
      setUnits(next)
      await mockCloud.setUnits(next)
    } catch (e) {
      console.error('API create failed, saving local', e)
      const next = [...units, { ...unitWithWeight, id: `unit-${Date.now()}` }]
      setUnits(next)
      await mockCloud.setUnits(next)
    }
  }

  const updateUnit = async (id: string, data: Partial<Unit>) => {
    try {
      await updateUnitApi(id, data)
      const next = units.map((u) => (u.id === id ? { ...u, ...data } : u))
      // Sort after update in case weight was manually changed
      next.sort((a, b) => (a.weight || 0) - (b.weight || 0))
      setUnits(next)
      await mockCloud.setUnits(next)
    } catch (e) {
      console.error('API update failed, saving local', e)
      const next = units.map((u) => (u.id === id ? { ...u, ...data } : u))
      next.sort((a, b) => (a.weight || 0) - (b.weight || 0))
      setUnits(next)
      await mockCloud.setUnits(next)
    }
  }

  const deleteUnit = async (id: string) => {
    try {
      await deleteUnitApi(id)
      const next = units.filter((u) => u.id !== id)
      setUnits(next)
      await mockCloud.setUnits(next)
    } catch (e) {
      console.error('API delete failed, saving local', e)
      const next = units.filter((u) => u.id !== id)
      setUnits(next)
      await mockCloud.setUnits(next)
    }
  }

  const reorderUnits = async (startIndex: number, endIndex: number) => {
    const next = Array.from(units)
    const [removed] = next.splice(startIndex, 1)
    next.splice(endIndex, 0, removed)

    // Assign new weights based on index
    const updatedUnits = next.map((u, index) => ({ ...u, weight: index }))

    // Optimistic UI update
    setUnits(updatedUnits)

    try {
      // Sync weights to database
      await updateUnitWeightsApi(
        updatedUnits.map((u) => ({ id: u.id, weight: u.weight as number })),
      )
      await mockCloud.setUnits(updatedUnits)
    } catch (e) {
      console.error('API reorder failed, falling back to local', e)
      await mockCloud.setUnits(updatedUnits)
      throw e // Throw so UI can catch and show error toast
    }
  }

  const addUser = async (user: Omit<AppUser, 'id'>) => {
    const next = [
      ...users,
      { ...user, id: Date.now().toString(), createdAt: user.createdAt || new Date().toISOString() },
    ]
    setUsers(next)
    await mockCloud.setUsers(next)
  }

  const updateUser = async (id: string, data: Partial<AppUser>) => {
    const next = users.map((u) => (u.id === id ? { ...u, ...data } : u))
    setUsers(next)
    await mockCloud.setUsers(next)
  }

  const deleteUser = async (id: string) => {
    const next = users.filter((u) => u.id !== id)
    setUsers(next)
    await mockCloud.setUsers(next)
  }

  const addContact = async (contact: Omit<Contact, 'id'>) => {
    const next = [...contacts, { ...contact, id: Date.now().toString() }]
    setContacts(next)
    await mockCloud.setContacts(next)
  }

  const updateContact = async (id: string, data: Partial<Contact>) => {
    const next = contacts.map((c) => (c.id === id ? { ...c, ...data } : c))
    setContacts(next)
    await mockCloud.setContacts(next)
  }

  const deleteContact = async (id: string) => {
    const next = contacts.filter((c) => c.id !== id)
    setContacts(next)
    await mockCloud.setContacts(next)
  }

  return React.createElement(
    SettingsContext.Provider,
    {
      value: {
        units,
        users,
        contacts,
        appLogo,
        isLoading,
        fetchData,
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
