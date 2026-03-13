import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react'
import { SystemLog } from '@/types'

interface LogStore {
  logs: SystemLog[]
  addLog: (log: Omit<SystemLog, 'id' | 'createdAt'>) => void
}

const LogContext = createContext<LogStore | undefined>(undefined)

export const LogProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [logs, setLogs] = useState<SystemLog[]>(() => {
    const saved = localStorage.getItem('jcln_logs')
    if (saved) {
      try {
        return JSON.parse(saved)
      } catch (e) {
        return []
      }
    }
    return []
  })

  useEffect(() => {
    localStorage.setItem('jcln_logs', JSON.stringify(logs))
  }, [logs])

  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'jcln_logs' && e.newValue) {
        try {
          setLogs(JSON.parse(e.newValue))
        } catch (err) {
          // Silent catch
        }
      }
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  const addLog = (log: Omit<SystemLog, 'id' | 'createdAt'>) => {
    const newLog: SystemLog = {
      ...log,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
    }
    setLogs((prev) => [newLog, ...prev])
  }

  return React.createElement(LogContext.Provider, { value: { logs, addLog } }, children)
}

export default function useLogStore() {
  const context = useContext(LogContext)
  if (!context) throw new Error('useLogStore must be used within a LogProvider')
  return context
}
