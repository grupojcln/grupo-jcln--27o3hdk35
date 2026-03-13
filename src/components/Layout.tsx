import { Outlet } from 'react-router-dom'
import { useEffect, useRef } from 'react'
import { SidebarProvider } from '@/components/ui/sidebar'
import { AppSidebar } from './layout/AppSidebar'
import { AppHeader } from './layout/AppHeader'
import { useToast } from '@/hooks/use-toast'
import useSettingsStore from '@/stores/useSettingsStore'

export default function Layout() {
  const { users } = useSettingsStore()
  const { toast } = useToast()

  const prevUsersRef = useRef(users)

  useEffect(() => {
    if (prevUsersRef.current.length > 0 && users.length > prevUsersRef.current.length) {
      const newPendingUsers = users.filter(
        (u) => u.status === 'pending' && !prevUsersRef.current.find((pu) => pu.id === u.id),
      )

      if (newPendingUsers.length > 0) {
        newPendingUsers.forEach((u) => {
          toast({
            title: 'Novo registro de acesso',
            description: `${u.name} (${u.email}) solicitou acesso e está aguardando aprovação.`,
          })
        })
      }
    }
    prevUsersRef.current = users
  }, [users, toast])

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-slate-50/50 dark:bg-slate-950 text-slate-900 dark:text-slate-50">
        <AppSidebar />
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <AppHeader />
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
