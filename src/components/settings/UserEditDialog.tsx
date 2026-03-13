import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { supabase } from '@/lib/supabase/client'
import { useToast } from '@/hooks/use-toast'
import { Profile } from '@/hooks/use-auth'
import { Loader2 } from 'lucide-react'

interface UserEditDialogProps {
  user: Profile | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export function UserEditDialog({ user, open, onOpenChange, onSuccess }: UserEditDialogProps) {
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    role: 'user',
    is_active: false,
  })

  // Prevent crashes by ensuring valid defaults when data is missing or undefined
  useEffect(() => {
    if (user && open) {
      setFormData({
        name: user.name || '',
        role: user.role === 'admin' ? 'admin' : 'user',
        is_active: !!user.is_active,
      })
    } else if (!open) {
      // Clear form state when closing the dialog
      const timer = setTimeout(() => {
        setFormData({ name: '', role: 'user', is_active: false })
      }, 300)
      return () => clearTimeout(timer)
    }
  }, [user, open])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return

    setIsLoading(true)

    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          name: formData.name,
          role: formData.role,
          is_active: formData.is_active,
        })
        .eq('id', user.id)

      if (error) throw error

      toast({
        title: 'Usuário atualizado',
        description: 'As informações foram salvas com sucesso.',
        className: 'border-emerald-500',
      })
      onSuccess()
      onOpenChange(false)
    } catch (error: any) {
      toast({
        title: 'Erro ao atualizar',
        description: error.message || 'Não foi possível salvar as alterações. Tente novamente.',
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  // Double-check values to guarantee UI components don't receive invalid props and crash
  const safeName = formData.name || ''
  const safeRole = ['admin', 'user'].includes(formData.role) ? formData.role : 'user'
  const safeIsActive = !!formData.is_active

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Editar Usuário</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="edit-name">Nome Completo</Label>
            <Input
              id="edit-name"
              value={safeName}
              onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="Nome do usuário"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-role">Perfil de Acesso</Label>
            <Select
              value={safeRole}
              onValueChange={(value) => setFormData((prev) => ({ ...prev, role: value }))}
            >
              <SelectTrigger id="edit-role">
                <SelectValue placeholder="Selecione o perfil" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="user">Colaborador (Padrão)</SelectItem>
                <SelectItem value="admin">Administrador</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between rounded-lg border p-3 shadow-sm bg-slate-50/50 dark:bg-zinc-900/50">
            <div className="space-y-0.5">
              <Label htmlFor="edit-status">Status da Conta</Label>
              <p className="text-sm text-muted-foreground">
                Ative ou inative o acesso deste usuário.
              </p>
            </div>
            <Switch
              id="edit-status"
              checked={safeIsActive}
              onCheckedChange={(checked) =>
                setFormData((prev) => ({ ...prev, is_active: checked }))
              }
              className="data-[state=checked]:bg-emerald-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="bg-orange-500 hover:bg-orange-600 text-white"
            >
              {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Salvar Alterações
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
