import { useEffect, useState } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { UserCircle, ShieldAlert, Edit2, Trash2, CalendarDays, Loader2, Plus } from 'lucide-react'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { supabase } from '@/lib/supabase/client'
import { Profile, useAuth } from '@/hooks/use-auth'
import { useToast } from '@/hooks/use-toast'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { UserEditDialog } from './UserEditDialog'
import { UserAddDialog } from './UserAddDialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

export function UsersTab() {
  const [users, setUsers] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()
  const { profile: currentUser } = useAuth()

  // Modals State
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editUser, setEditUser] = useState<Profile | null>(null)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [deleteUser, setDeleteUser] = useState<Profile | null>(null)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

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

    setUsers(users.map((u) => (u.id === userId ? { ...u, ...updatePayload } : u)))

    const { error } = await supabase.from('profiles').update(updatePayload).eq('id', userId)

    if (error) {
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

  const handleEditClick = (user: Profile) => {
    setEditUser(user)
    setIsEditDialogOpen(true)
  }

  const handleDeleteClick = (user: Profile) => {
    setDeleteUser(user)
    setIsDeleteDialogOpen(true)
  }

  const confirmDelete = async () => {
    if (!deleteUser) return
    setIsDeleting(true)

    try {
      const { error } = await supabase.rpc('delete_user', { target_user_id: deleteUser.id })

      if (error) throw error

      toast({
        title: 'Usuário excluído',
        description: 'O usuário foi removido permanentemente do sistema.',
        className: 'border-emerald-500',
      })

      setUsers(users.filter((u) => u.id !== deleteUser.id))
    } catch (error: any) {
      toast({
        title: 'Erro ao excluir',
        description: error.message || 'Não foi possível excluir este usuário.',
        variant: 'destructive',
      })
    } finally {
      setIsDeleting(false)
      setIsDeleteDialogOpen(false)
      setDeleteUser(null)
    }
  }

  if (currentUser?.role !== 'admin') {
    return (
      <div className="p-12 text-center bg-white dark:bg-zinc-900 rounded-lg border border-slate-200 dark:border-zinc-800 shadow-sm animate-fade-in-up">
        <ShieldAlert className="w-16 h-16 text-rose-500 mx-auto mb-4 opacity-80" />
        <h3 className="text-xl font-bold text-slate-900 dark:text-white">Acesso Restrito</h3>
        <p className="text-muted-foreground mt-2 max-w-md mx-auto">
          Apenas administradores podem gerenciar usuários do sistema. Se você precisa de acesso,
          entre em contato com um administrador.
        </p>
      </div>
    )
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
            Edite, aprove e gerencie o acesso de todos os colaboradores.
          </p>
        </div>
        <Button
          onClick={() => setIsAddDialogOpen(true)}
          className="bg-orange-500 hover:bg-orange-600 text-white font-medium shadow-sm"
        >
          <Plus className="w-4 h-4 mr-2" />
          Adicionar Colaborador
        </Button>
      </div>

      <div className="bg-white dark:bg-zinc-900 rounded-lg border border-slate-200 dark:border-zinc-800 shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50 dark:bg-zinc-950">
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Perfil</TableHead>
              <TableHead>Data de Cadastro</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-slate-500">
                  <div className="flex justify-center items-center gap-2">
                    <Loader2 className="w-5 h-5 text-orange-500 animate-spin" />
                    Carregando usuários...
                  </div>
                </TableCell>
              </TableRow>
            ) : users.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-slate-500">
                  Nenhum usuário encontrado na base de dados.
                </TableCell>
              </TableRow>
            ) : (
              users.map((user) => (
                <TableRow key={user.id} className="hover:bg-slate-50 dark:hover:bg-zinc-800/50">
                  <TableCell className="font-medium text-slate-900 dark:text-slate-100">
                    {user.name || 'Sem nome'}
                  </TableCell>
                  <TableCell className="text-slate-600 dark:text-slate-400">{user.email}</TableCell>
                  <TableCell>
                    <Badge
                      variant={user.role === 'admin' ? 'default' : 'secondary'}
                      className="capitalize bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-zinc-800 dark:text-slate-300 border-none shadow-none"
                    >
                      {user.role === 'admin' ? 'Administrador' : 'Colaborador'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-sm">
                      <CalendarDays className="w-4 h-4 opacity-70" />
                      {format(new Date(user.created_at), 'dd/MM/yyyy', { locale: ptBR })}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Switch
                        checked={user.is_active}
                        onCheckedChange={() => toggleStatus(user.id, user.is_active)}
                        className="data-[state=checked]:bg-emerald-500"
                        disabled={currentUser?.id === user.id}
                      />
                      <span
                        className={`text-sm font-semibold ${user.is_active ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500'}`}
                      >
                        {user.is_active ? 'Ativo' : 'Pendente'}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEditClick(user)}
                        className="hover:text-orange-500 hover:bg-orange-50 dark:hover:bg-orange-900/30 h-8 w-8"
                        title="Editar usuário"
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteClick(user)}
                        disabled={currentUser?.id === user.id}
                        className="hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/30 h-8 w-8"
                        title={
                          currentUser?.id === user.id
                            ? 'Você não pode excluir sua própria conta'
                            : 'Excluir usuário'
                        }
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <UserAddDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onSuccess={fetchUsers}
      />

      <UserEditDialog
        user={editUser}
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        onSuccess={fetchUsers}
      />

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-rose-600">Excluir Usuário</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir o usuário{' '}
              <strong className="text-slate-900 dark:text-white">
                {deleteUser?.name || deleteUser?.email}
              </strong>
              ? Esta ação removerá completamente o acesso da pessoa ao sistema e não pode ser
              desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault()
                confirmDelete()
              }}
              className="bg-rose-600 hover:bg-rose-700 text-white"
              disabled={isDeleting}
            >
              {isDeleting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              Sim, Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
