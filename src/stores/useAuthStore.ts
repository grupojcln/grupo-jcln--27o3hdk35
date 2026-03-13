import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react'

export interface User {
  id: string
  name: string
  email: string
}

interface AuthStore {
  user: User | null
  login: (user: User) => void
  logout: () => void
}

const AuthContext = createContext<AuthStore | undefined>(undefined)

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('jcln_user')
    return saved ? JSON.parse(saved) : null
  })

  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'jcln_user') {
        try {
          setUser(e.newValue ? JSON.parse(e.newValue) : null)
        } catch (err) {
          // Silent catch
        }
      }
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  const login = (newUser: User) => {
    setUser(newUser)
    localStorage.setItem('jcln_user', JSON.stringify(newUser))
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('jcln_user')
  }

  return React.createElement(AuthContext.Provider, { value: { user, login, logout } }, children)
}

export default function useAuthStore() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuthStore must be used within an AuthProvider')
  return context
}
