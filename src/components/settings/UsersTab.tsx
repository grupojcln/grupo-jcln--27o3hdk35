import { useEffect, useState } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { UserCircle, ShieldAlert } from 'lucide-react'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { supabase } from '@/lib/supabase/client'
import { Profile } from '@/hooks/use-auth'
import { useToast } from '@/hooks/use-toast'

export function UsersTab() {
  const [users, setUsers] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false })
    if (data) setUsers(data as Profile[])
    setLoading(false)
  }

  const toggleStatus = async (userId: string, currentStatus: boolean) => {
    const newStatus = !currentStatus
    const updatePayload = { is_active: newStatus }

    // Optimistic update
    setUsers(users.map((u) => (u.id === userId ? { ...u, ...updatePayload } : u)))

    const { error } = await supabase.from('profiles').update(updatePayload).eq('id', userId)

    if (error) {
      // Revert on error
      setUsers(users.map((u) => (u.id === userId ? { ...u, is_active: currentStatus } : u)))
      toast({
        title: 'Erro de Atualização',
        description: 'Não foi possível alterar o status do usuário.',
        variant: 'destructive',
      })
    } else {
      toast({
        title: 'Status Atualizado',
        description: `O usuário foi ${newStatus ? 'ativado' : 'inativado'} com sucesso.`,
      })
    }
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex justify-between items-center bg-white dark:bg-zinc-900 p-4 rounded-lg border border-slate-200 dark:border-zinc-800 shadow-sm">
        <div>
          <h3 className="text-lg font-bold text-black dark:text-white flex items-center gap-2">
            <UserCircle className="w-5 h-5 text-orange-500" />
            Gestão de Usuários
          </h3>
          <p className="text-sm text-muted-foreground flex items-center gap-1.5 mt-1">
            <ShieldAlert className="w-4 h-4 text-amber-500" />
            Aprove e gerencie o acesso dos colaboradores ao sistema.
          </p>
        </div>
      </div>

      <div className="bg-white dark:bg-zinc-900 rounded-lg border border-slate-200 dark:border-zinc-800 shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50 dark:bg-zinc-950">
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Perfil</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-6 text-slate-500">
                  <div className="flex justify-center items-center gap-2">
                    <div className="w-4 h-4 border-2 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
                    Carregando usuários...
                  </div>
                </TableCell>
              </TableRow>
            ) : users.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-6 text-slate-500">
                  Nenhum usuário encontrado na base de dados.
                </TableCell>
              </TableRow>
            ) : (
              users.map((user) => (
                <TableRow key={user.id} className="hover:bg-slate-50 dark:hover:bg-zinc-800/50">
                  <TableCell className="font-medium">{user.name || 'Sem nome'}</TableCell>
                  <TableCell className="text-slate-600 dark:text-slate-400">{user.email}</TableCell>
                  <TableCell>
                    <Badge
                      variant={user.role === 'admin' ? 'default' : 'secondary'}
                      className="capitalize bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-zinc-800 dark:text-slate-300"
                    >
                      {user.role === 'admin' ? 'Administrador' : user.role || 'Padrão'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Switch
                        checked={user.is_active}
                        onCheckedChange={() => toggleStatus(user.id, user.is_active)}
                        className="data-[state=checked]:bg-emerald-500"
                      />
                      <span
                        className={`text-sm font-semibold ${user.is_active ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500'}`}
                      >
                        {user.is_active ? 'Ativo' : 'Pendente'}
                      </span>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
