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
import { Edit2, Trash2, Plus, Contact as ContactIcon } from 'lucide-react'
import useSettingsStore from '@/stores/useSettingsStore'
import { ContactDialog } from './ContactDialog'
import { Contact } from '@/types'

export function ContactsTab() {
  const { contacts, deleteContact } = useSettingsStore()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingContact, setEditingContact] = useState<Contact | null>(null)

  const handleAdd = () => {
    setEditingContact(null)
    setDialogOpen(true)
  }

  const handleEdit = (contact: Contact) => {
    setEditingContact(contact)
    setDialogOpen(true)
  }

  const handleDelete = (id: string) => {
    if (confirm('Tem certeza que deseja excluir este contato?')) {
      deleteContact(id)
    }
  }

  return (
    <div className="space-y-4 animate-fade-in-up">
      <div className="flex justify-between items-center bg-white dark:bg-zinc-900 p-4 rounded-lg border border-slate-200 dark:border-zinc-800 shadow-sm">
        <div>
          <h3 className="text-lg font-bold text-black dark:text-white flex items-center gap-2">
            <ContactIcon className="w-5 h-5 text-orange-500" />
            Gestão de Contatos
          </h3>
          <p className="text-sm text-muted-foreground">
            Gerencie fornecedores, funcionários e outros destinatários.
          </p>
        </div>
        <Button
          onClick={handleAdd}
          className="bg-orange-500 hover:bg-orange-600 text-white font-medium shadow-sm"
        >
          <Plus className="w-4 h-4 mr-2" /> Novo Contato
        </Button>
      </div>

      <div className="bg-white dark:bg-zinc-900 rounded-lg border border-slate-200 dark:border-zinc-800 overflow-hidden shadow-sm">
        <Table>
          <TableHeader className="bg-slate-50 dark:bg-zinc-950">
            <TableRow>
              <TableHead className="font-semibold text-black dark:text-white">Nome</TableHead>
              <TableHead className="text-right font-semibold text-black dark:text-white">
                Ações
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {contacts.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={2}
                  className="text-center py-12 text-slate-500 bg-slate-50/50 dark:bg-zinc-900/50"
                >
                  <div className="flex flex-col items-center justify-center">
                    <div className="w-12 h-12 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center mb-3">
                      <ContactIcon className="w-6 h-6 text-orange-500" />
                    </div>
                    <p className="font-medium text-slate-700 dark:text-slate-300">
                      Nenhum contato cadastrado
                    </p>
                    <p className="text-xs mt-1 text-slate-500">
                      Os contatos são salvos automaticamente ao registrar despesas, ou clique em
                      "Novo Contato".
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              contacts.map((contact) => (
                <TableRow
                  key={contact.id}
                  className="hover:bg-orange-50/50 dark:hover:bg-orange-950/20"
                >
                  <TableCell className="font-medium text-slate-900 dark:text-slate-100">
                    {contact.name}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleEdit(contact)}
                      className="hover:text-orange-500 hover:bg-orange-50 dark:hover:bg-orange-900/30"
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(contact.id)}
                      className="hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/30"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
      <ContactDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        contactToEdit={editingContact}
      />
    </div>
  )
}
