import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
  useEffect,
  useCallback,
} from 'react'
import { SystemLog } from '@/types'
import { mockCloud } from '@/lib/mockCloud'

interface LogStore {
  logs: SystemLog[]
  isLoading: boolean
  fetchData: () => Promise<void>
  addLog: (log: Omit<SystemLog, 'id' | 'createdAt'>) => Promise<void>
}

const LogContext = createContext<LogStore | undefined>(undefined)

export const LogProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [logs, setLogs] = useState<SystemLog[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const fetchData = useCallback(async () => {
    setIsLoading(true)
    const data = await mockCloud.getLogs()
    setLogs(data)
    setIsLoading(false)
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  useEffect(() => {
    const unsub = mockCloud.subscribe((key) => {
      if (key === 'logs') mockCloud.getLogs().then(setLogs)
    })
    return unsub
  }, [])

  const addLog = async (log: Omit<SystemLog, 'id' | 'createdAt'>) => {
    const newLog: SystemLog = {
      ...log,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
    }
    const next = [newLog, ...logs]
    setLogs(next)
    await mockCloud.setLogs(next)
  }

  return React.createElement(
    LogContext.Provider,
    { value: { logs, isLoading, fetchData, addLog } },
    children,
  )
}

export default function useLogStore() {
  const context = useContext(LogContext)
  if (!context) throw new Error('useLogStore must be used within LogProvider')
  return context
}
