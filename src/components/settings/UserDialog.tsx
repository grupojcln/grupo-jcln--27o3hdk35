import { useEffect, useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import useSettingsStore from '@/stores/useSettingsStore'
import { AppUser, UserStatus } from '@/types'

export function UserDialog({
  open,
  onOpenChange,
  userToEdit,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  userToEdit?: AppUser | null
}) {
  const { addUser, updateUser } = useSettingsStore()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [status, setStatus] = useState<UserStatus>('active')

  useEffect(() => {
    if (userToEdit) {
      setName(userToEdit.name)
      setEmail(userToEdit.email)
      setPassword('')
      setStatus(userToEdit.status || 'active')
    } else {
      setName('')
      setEmail('')
      setPassword('')
      setStatus('active')
    }
  }, [userToEdit, open])

  const handleSave = () => {
    if (userToEdit) {
      updateUser(userToEdit.id, {
        name,
        email,
        ...(password ? { password } : {}),
        role: 'Administrador',
        status,
      })
    } else {
      addUser({
        name,
        email,
        password,
        role: 'Administrador',
        status,
        createdAt: new Date().toISOString(),
      })
    }
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="border-t-4 border-t-orange-500">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-black dark:text-white">
            {userToEdit ? 'Editar Usuário' : 'Novo Usuário'}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Nome Completo</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: João Silva"
            />
          </div>
          <div className="space-y-2">
            <Label>E-mail</Label>
            <Input
              value={email}
              type="email"
              onChange={(e) => setEmail(e.target.value)}
              placeholder="joao@grupojcln.com"
            />
          </div>
          <div className="space-y-2">
            <Label>{userToEdit ? 'Nova Senha (Opcional)' : 'Senha'}</Label>
            <Input
              value={password}
              type="password"
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Digite a senha"
              required={!userToEdit}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Perfil de Acesso</Label>
              <select
                className="flex h-10 w-full rounded-md border border-input bg-slate-100 dark:bg-zinc-800 px-3 py-2 text-sm ring-offset-background disabled:opacity-70 disabled:cursor-not-allowed"
                value="Administrador"
                disabled
              >
                <option value="Administrador">Administrador</option>
              </select>
              <p className="text-[10px] text-muted-foreground mt-1 leading-tight">
                Acesso administrativo total
              </p>
            </div>
            <div className="space-y-2">
              <Label>Status da Conta</Label>
              <select
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
                value={status}
                onChange={(e) => setStatus(e.target.value as UserStatus)}
              >
                <option value="active">Ativo</option>
                <option value="pending">Pendente</option>
                <option value="rejected">Recusado</option>
              </select>
            </div>
          </div>
          <Button
            onClick={handleSave}
            className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold mt-4"
          >
            Salvar Usuário
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
