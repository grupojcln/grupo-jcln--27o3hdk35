import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Settings } from 'lucide-react'
import { UsersTab } from '@/components/settings/UsersTab'
import { VisualIdentityTab } from '@/components/settings/VisualIdentityTab'
import { ContactsTab } from '@/components/settings/ContactsTab'
import { CompaniesTab } from '@/components/settings/CompaniesTab'
import { SystemResetTab } from '@/components/settings/SystemResetTab'
import { ExportReportsTab } from '@/components/settings/ExportReportsTab'
import { useAuth } from '@/hooks/use-auth'

export default function SettingsPage() {
  const { profile } = useAuth()
  const isAdmin = profile?.role === 'admin'

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-black dark:text-white flex items-center gap-2">
          <Settings className="w-6 h-6 text-orange-500" />
          Configurações do Sistema
        </h2>
        <p className="text-muted-foreground mt-1">
          Gerencie unidades, usuários, contatos e a identidade visual do grupo.
        </p>
      </div>

      <Tabs defaultValue="unidades" className="w-full">
        <TabsList className="bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-1 flex-wrap h-auto justify-start gap-1">
          <TabsTrigger
            value="unidades"
            className="data-[state=active]:bg-white dark:data-[state=active]:bg-zinc-800 data-[state=active]:text-orange-500 data-[state=active]:shadow-sm font-medium"
          >
            Unidades
          </TabsTrigger>
          <TabsTrigger
            value="usuarios"
            className="data-[state=active]:bg-white dark:data-[state=active]:bg-zinc-800 data-[state=active]:text-orange-500 data-[state=active]:shadow-sm font-medium"
          >
            Usuários
          </TabsTrigger>
          <TabsTrigger
            value="contatos"
            className="data-[state=active]:bg-white dark:data-[state=active]:bg-zinc-800 data-[state=active]:text-orange-500 data-[state=active]:shadow-sm font-medium"
          >
            Contatos
          </TabsTrigger>
          <TabsTrigger
            value="identidade"
            className="data-[state=active]:bg-white dark:data-[state=active]:bg-zinc-800 data-[state=active]:text-orange-500 data-[state=active]:shadow-sm font-medium"
          >
            Identidade Visual
          </TabsTrigger>
          {isAdmin && (
            <>
              <TabsTrigger
                value="exportar"
                className="data-[state=active]:bg-white dark:data-[state=active]:bg-zinc-800 data-[state=active]:text-orange-500 data-[state=active]:shadow-sm font-medium"
              >
                Exportar Relatórios
              </TabsTrigger>
              <TabsTrigger
                value="reset"
                className="data-[state=active]:bg-white dark:data-[state=active]:bg-zinc-800 data-[state=active]:text-rose-500 data-[state=active]:shadow-sm font-medium"
              >
                Reset do Sistema
              </TabsTrigger>
            </>
          )}
        </TabsList>

        <TabsContent value="unidades" className="mt-4 outline-none">
          <CompaniesTab />
        </TabsContent>
        <TabsContent value="usuarios" className="mt-4 outline-none">
          <UsersTab />
        </TabsContent>
        <TabsContent value="contatos" className="mt-4 outline-none">
          <ContactsTab />
        </TabsContent>
        <TabsContent value="identidade" className="mt-4 outline-none">
          <VisualIdentityTab />
        </TabsContent>
        {isAdmin && (
          <>
            <TabsContent value="exportar" className="mt-4 outline-none">
              <ExportReportsTab />
            </TabsContent>
            <TabsContent value="reset" className="mt-4 outline-none">
              <SystemResetTab />
            </TabsContent>
          </>
        )}
      </Tabs>
    </div>
  )
}
