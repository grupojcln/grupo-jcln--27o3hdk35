import { Link, useLocation } from 'react-router-dom'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarHeader,
  SidebarFooter,
} from '@/components/ui/sidebar'
import { LayoutDashboard, FileText, LogOut } from 'lucide-react'
import { UNITS } from '@/lib/constants'
import { cn } from '@/lib/utils'
import useAuthStore from '@/stores/useAuthStore'

export function AppSidebar() {
  const location = useLocation()
  const { logout, user } = useAuthStore()

  return (
    <Sidebar
      variant="sidebar"
      className="border-r border-slate-200 bg-slate-50 dark:bg-zinc-950 dark:border-zinc-800"
    >
      <SidebarHeader className="p-4 flex items-center justify-center border-b dark:border-zinc-800">
        <div className="flex items-center gap-2 font-bold text-xl text-slate-800 dark:text-white">
          <div className="w-8 h-8 rounded-full bg-black flex items-center justify-center text-primary border-2 border-primary">
            J
          </div>
          Grupo JCLN
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Visão Geral</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={location.pathname === '/'}>
                  <Link to="/">
                    <LayoutDashboard className="w-4 h-4" />
                    <span>Dashboard</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Unidades</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {UNITS.map((unit) => {
                const isActive = location.pathname === `/unidade/${unit.id}`
                return (
                  <SidebarMenuItem key={unit.id}>
                    <SidebarMenuButton asChild isActive={isActive}>
                      <Link to={`/unidade/${unit.id}`}>
                        <img src={unit.logo} alt={unit.name} className="w-4 h-4 object-contain" />
                        <span className={cn(isActive && 'font-semibold')}>{unit.name}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Análises</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={location.pathname === '/relatorios'}>
                  <Link to="/relatorios">
                    <FileText className="w-4 h-4" />
                    <span>Relatórios</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t dark:border-zinc-800 p-2">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <div className="px-2 py-1.5 text-xs text-slate-500 truncate">{user?.name}</div>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  onClick={logout}
                  className="text-rose-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sair</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarFooter>
    </Sidebar>
  )
}
