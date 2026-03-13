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
  const [role, setRole] = useState('Operador')
  const [status, setStatus] = useState<UserStatus>('active')

  useEffect(() => {
    if (userToEdit) {
      setName(userToEdit.name)
      setEmail(userToEdit.email)
      setRole(userToEdit.role)
      setStatus(userToEdit.status || 'active')
    } else {
      setName('')
      setEmail('')
      setRole('Operador')
      setStatus('active')
    }
  }, [userToEdit, open])

  const handleSave = () => {
    if (userToEdit) {
      updateUser(userToEdit.id, { name, email, role, status })
    } else {
      addUser({ name, email, role, status, createdAt: new Date().toISOString() })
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
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Perfil de Acesso</Label>
              <select
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option value="Administrador">Administrador</option>
                <option value="Gerente">Gerente</option>
                <option value="Operador">Operador</option>
              </select>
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
