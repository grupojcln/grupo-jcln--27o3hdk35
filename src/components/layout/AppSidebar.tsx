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
import { LayoutDashboard, FileText, LogOut, Settings } from 'lucide-react'
import { cn } from '@/lib/utils'
import useAuthStore from '@/stores/useAuthStore'
import useSettingsStore from '@/stores/useSettingsStore'
import { CloudImage } from '@/components/ui/cloud-image'

export function AppSidebar() {
  const location = useLocation()
  const { logout, user } = useAuthStore()
  const { units, appLogo, users } = useSettingsStore()

  const pendingUsersCount = users.filter((u) => u.status === 'pending').length

  return (
    <Sidebar
      variant="sidebar"
      className="border-r border-slate-200 bg-slate-50 dark:bg-zinc-950 dark:border-zinc-800"
    >
      <SidebarHeader className="p-4 flex items-center justify-center border-b dark:border-zinc-800">
        <div
          className="flex items-center gap-2 font-bold text-xl text-slate-800 dark:text-white"
          translate="no"
        >
          {appLogo ? (
            <div className="w-8 h-8 rounded-md overflow-hidden flex items-center justify-center border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 shadow-sm">
              <CloudImage
                src={appLogo}
                fallbackText="J"
                className="w-full h-full object-contain p-1"
              />
            </div>
          ) : (
            <div className="w-8 h-8 rounded-md bg-black flex items-center justify-center text-orange-500 border border-orange-500 shadow-sm">
              J
            </div>
          )}
          GRUPO JCLN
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
              {units.map((unit) => {
                const isActive = location.pathname === `/unidade/${unit.id}`
                return (
                  <SidebarMenuItem key={unit.id}>
                    <SidebarMenuButton asChild isActive={isActive}>
                      <Link to={`/unidade/${unit.id}`}>
                        <div className="w-4 h-4 flex items-center justify-center shrink-0 rounded-[3px] overflow-hidden bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-700">
                          {unit.logo_url ? (
                            <CloudImage
                              src={unit.logo_url}
                              version={unit.logo_versao}
                              fallbackText={unit.shortName.charAt(0)}
                              className="w-full h-full object-contain"
                            />
                          ) : (
                            <div
                              className="w-full h-full flex items-center justify-center text-[8px] font-bold text-white"
                              style={{ backgroundColor: unit.color || '#f97316' }}
                            >
                              {unit.shortName.charAt(0)}
                            </div>
                          )}
                        </div>
                        <span
                          translate="no"
                          className={cn(
                            isActive && 'font-semibold text-orange-600 dark:text-orange-400',
                          )}
                        >
                          {unit.name}
                        </span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Administração</SidebarGroupLabel>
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
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={location.pathname === '/configuracoes'}>
                  <Link to="/configuracoes" className="flex w-full items-center">
                    <Settings className="w-4 h-4 mr-2" />
                    <span className="flex-1">Configurações</span>
                    {pendingUsersCount > 0 && (
                      <span className="ml-auto bg-rose-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[20px] text-center shrink-0">
                        {pendingUsersCount}
                      </span>
                    )}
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
