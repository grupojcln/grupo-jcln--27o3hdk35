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
} from '@/components/ui/sidebar'
import { LayoutDashboard, Store, FileText, Building2 } from 'lucide-react'
import { UNITS } from '@/lib/constants'
import { cn } from '@/lib/utils'

export function AppSidebar() {
  const location = useLocation()

  return (
    <Sidebar variant="sidebar" className="border-r border-slate-200 bg-slate-50 dark:bg-slate-900">
      <SidebarHeader className="p-4 flex items-center justify-center border-b">
        <div className="flex items-center gap-2 font-bold text-xl text-slate-800 dark:text-white">
          <div className="w-8 h-8 rounded bg-[#FFD100] flex items-center justify-center text-slate-900">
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
                const isOffice = unit.id === 'office'
                return (
                  <SidebarMenuItem key={unit.id}>
                    <SidebarMenuButton asChild isActive={isActive}>
                      <Link to={`/unidade/${unit.id}`}>
                        {isOffice ? (
                          <Building2 className="w-4 h-4" />
                        ) : (
                          <Store className="w-4 h-4" />
                        )}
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
    </Sidebar>
  )
}
