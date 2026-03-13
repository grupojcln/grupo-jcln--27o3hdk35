import { Outlet } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { SidebarProvider } from '@/components/ui/sidebar'
import { AppSidebar } from './layout/AppSidebar'
import { AppHeader } from './layout/AppHeader'
import { useToast } from '@/hooks/use-toast'
import { WifiOff, Cloud } from 'lucide-react'

export default function Layout() {
  const { toast } = useToast()
  const [isOnline, setIsOnline] = useState(navigator.onLine)
  const [isSyncing, setIsSyncing] = useState(false)

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true)
      setIsSyncing(true)
    }
    const handleOffline = () => setIsOnline(false)
    const handleSyncComplete = () => {
      setIsSyncing(false)
      toast({
        title: 'Sincronização Concluída',
        description: 'Todos os seus dados offline foram enviados para a nuvem.',
        className: 'border-emerald-500',
      })
    }

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    window.addEventListener('sync-completed', handleSyncComplete)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
      window.removeEventListener('sync-completed', handleSyncComplete)
    }
  }, [toast])

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-slate-50/50 dark:bg-slate-950 text-slate-900 dark:text-slate-50">
        <AppSidebar />
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <AppHeader />

          {!isOnline && (
            <div className="bg-amber-500 text-amber-950 px-4 py-2 flex items-center justify-center gap-2 text-sm font-medium shrink-0 shadow-inner animate-fade-in-down">
              <WifiOff className="w-4 h-4" />
              Você está offline. As alterações serão salvas localmente e sincronizadas com a nuvem
              quando a conexão retornar.
            </div>
          )}
          {isSyncing && isOnline && (
            <div className="bg-blue-500 text-white px-4 py-2 flex items-center justify-center gap-2 text-sm font-medium shrink-0 shadow-inner animate-fade-in-down">
              <Cloud className="w-4 h-4 animate-pulse" />
              Sincronizando seus dados com a nuvem...
            </div>
          )}

          <main className="flex-1 overflow-auto p-4 md:p-6 lg:p-8 relative">
            <div className="mx-auto max-w-7xl w-full animate-fade-in-up">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  )
}
