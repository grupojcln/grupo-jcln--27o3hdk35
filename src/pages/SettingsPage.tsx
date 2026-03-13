import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Settings } from 'lucide-react'
import { CompaniesTab } from '@/components/settings/CompaniesTab'
import { UsersTab } from '@/components/settings/UsersTab'
import { VisualIdentityTab } from '@/components/settings/VisualIdentityTab'
import { ContactsTab } from '@/components/settings/ContactsTab'

export default function SettingsPage() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-black dark:text-white flex items-center gap-2">
          <Settings className="w-6 h-6 text-orange-500" />
          Configurações do Sistema
        </h2>
        <p className="text-muted-foreground mt-1">
          Gerencie usuários, empresas e configurações globais.
        </p>
      </div>

      <Tabs defaultValue="empresas" className="w-full">
        <TabsList className="bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-1 flex-wrap h-auto justify-start gap-1">
          <TabsTrigger
            value="empresas"
            className="data-[state=active]:bg-white dark:data-[state=active]:bg-zinc-800 data-[state=active]:text-orange-500 data-[state=active]:shadow-sm font-medium"
          >
            Empresas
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
        </TabsList>

        <TabsContent value="empresas" className="mt-4 outline-none">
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
      </Tabs>
    </div>
  )
}
