import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Edit2, Trash2, Plus, UserCircle, Check, X, ShieldAlert } from 'lucide-react'
import useSettingsStore from '@/stores/useSettingsStore'
import { UserDialog } from './UserDialog'
import { AppUser } from '@/types'
import { cn } from '@/lib/utils'

export function UsersTab() {
  const { users, deleteUser, updateUser } = useSettingsStore()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<AppUser | null>(null)

  const pendingUsers = users.filter((u) => u.status === 'pending')
  const activeUsers = users.filter((u) => u.status !== 'pending')

  const handleEdit = (user: AppUser) => {
    setEditingUser(user)
    setDialogOpen(true)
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
            <ShieldAlert className="w-4 h-4 text-emerald-500" />
            Todos os usuários aprovados recebem acesso administrativo total automaticamente
          </p>
        </div>
        <Button
          onClick={() => {
            setEditingUser(null)
            setDialogOpen(true)
          }}
          className="bg-orange-500 hover:bg-orange-600 text-white"
        >
          <Plus className="w-4 h-4 mr-2" /> Novo Usuário
        </Button>
      </div>

      {pendingUsers.length > 0 && (
        <div className="bg-white dark:bg-zinc-900 rounded-lg border border-orange-200 dark:border-orange-900/50 shadow-sm overflow-hidden">
          <div className="bg-orange-50 dark:bg-orange-950/20 px-4 py-3 border-b border-orange-200 dark:border-orange-900/50 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
            <h4 className="font-semibold text-orange-800 dark:text-orange-400">
              Aprovações Pendentes
            </h4>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>E-mail</TableHead>
                <TableHead>Data de Registro</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pendingUsers.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="font-medium">{user.name}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>
                    {new Date(user.createdAt || new Date()).toLocaleDateString('pt-BR')}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        size="sm"
                        className="bg-emerald-500 hover:bg-emerald-600 text-white h-8"
                        onClick={() =>
                          updateUser(user.id, { status: 'active', role: 'Administrador' })
                        }
                      >
                        <Check className="w-4 h-4 mr-1" /> Aprovar
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-rose-600 border-rose-200 hover:bg-rose-50 h-8"
                        onClick={() => updateUser(user.id, { status: 'rejected' })}
                      >
                        <X className="w-4 h-4 mr-1" /> Recusar
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <div className="bg-white dark:bg-zinc-900 rounded-lg border border-slate-200 dark:border-zinc-800 shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50 dark:bg-zinc-950">
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>E-mail</TableHead>
              <TableHead>Perfil</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {activeUsers.map((user) => (
              <TableRow key={user.id}>
                <TableCell className="font-medium">{user.name}</TableCell>
                <TableCell className="text-slate-600 dark:text-slate-400">{user.email}</TableCell>
                <TableCell>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800 border border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800">
                    Administrador
                  </span>
                </TableCell>
                <TableCell>
                  <span
                    className={cn(
                      'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border',
                      user.status === 'rejected'
                        ? 'bg-rose-100 text-rose-800 border-rose-200'
                        : 'bg-emerald-100 text-emerald-800 border-emerald-200',
                    )}
                  >
                    {user.status === 'rejected' ? 'Recusado' : 'Ativo'}
                  </span>
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleEdit(user)}
                    className="hover:text-orange-500"
                  >
                    <Edit2 className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => confirm('Excluir usuário?') && deleteUser(user.id)}
                    className="hover:text-rose-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {activeUsers.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-6 text-slate-500">
                  Nenhum usuário cadastrado.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <UserDialog open={dialogOpen} onOpenChange={setDialogOpen} userToEdit={editingUser} />
    </div>
  )
}
