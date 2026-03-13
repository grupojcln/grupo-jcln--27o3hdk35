import { useEffect, useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import useSettingsStore from '@/stores/useSettingsStore'
import { Contact } from '@/types'

export function ContactDialog({
  open,
  onOpenChange,
  contactToEdit,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  contactToEdit?: Contact | null
}) {
  const { addContact, updateContact } = useSettingsStore()
  const [name, setName] = useState('')

  useEffect(() => {
    if (contactToEdit) {
      setName(contactToEdit.name)
    } else {
      setName('')
    }
  }, [contactToEdit, open])

  const handleSave = () => {
    if (contactToEdit) {
      updateContact(contactToEdit.id, { name })
    } else {
      addContact({ name })
    }
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="border-t-4 border-t-orange-500 sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-black dark:text-white">
            {contactToEdit ? 'Editar Contato' : 'Novo Contato'}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Nome do Contato</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: João da Silva ou Mercado Atacadão"
            />
          </div>
          <Button
            onClick={handleSave}
            disabled={!name.trim()}
            className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold mt-4 disabled:bg-orange-300 dark:disabled:bg-orange-800"
          >
            Salvar Contato
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
