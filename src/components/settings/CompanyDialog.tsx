import { useEffect, useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import useSettingsStore from '@/stores/useSettingsStore'
import { Unit } from '@/types'

export function CompanyDialog({
  open,
  onOpenChange,
  unitToEdit,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  unitToEdit?: Unit | null
}) {
  const { addUnit, updateUnit } = useSettingsStore()
  const [name, setName] = useState('')
  const [shortName, setShortName] = useState('')
  const [logo, setLogo] = useState('')
  const [color, setColor] = useState('bg-orange-500')

  useEffect(() => {
    if (unitToEdit) {
      setName(unitToEdit.name)
      setShortName(unitToEdit.shortName)
      setLogo(unitToEdit.logo)
      setColor(unitToEdit.color)
    } else {
      setName('')
      setShortName('')
      setLogo('')
      setColor('bg-orange-500')
    }
  }, [unitToEdit, open])

  const handleSave = () => {
    if (unitToEdit) {
      updateUnit(unitToEdit.id, { name, shortName, logo, color })
    } else {
      addUnit({ name, shortName, logo, color })
    }
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="border-t-4 border-t-orange-500">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-black dark:text-white">
            {unitToEdit ? 'Editar Empresa' : 'Nova Empresa'}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Nome da Empresa</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Broiler Sul"
            />
          </div>
          <div className="space-y-2">
            <Label>Sigla / Nome Curto</Label>
            <Input
              value={shortName}
              onChange={(e) => setShortName(e.target.value)}
              placeholder="Ex: Broiler"
            />
          </div>
          <div className="space-y-2">
            <Label>URL da Logomarca</Label>
            <Input
              value={logo}
              onChange={(e) => setLogo(e.target.value)}
              placeholder="https://..."
            />
          </div>
          <Button
            onClick={handleSave}
            className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold mt-4"
          >
            Salvar Empresa
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
