import { useEffect, useState, useRef } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import useSettingsStore from '@/stores/useSettingsStore'
import { Unit } from '@/types'
import { Image as ImageIcon, X } from 'lucide-react'
import { uploadFileToCloud } from '@/lib/cloudStorage'
import { CloudImage } from '@/components/ui/cloud-image'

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
  const [logoUrl, setLogoUrl] = useState('')
  const [logoVersao, setLogoVersao] = useState('')
  const [color, setColor] = useState('bg-orange-500')
  const [isSaving, setIsSaving] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string>('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (unitToEdit) {
      setName(unitToEdit.name)
      setShortName(unitToEdit.shortName)
      setLogoUrl(unitToEdit.logo_url || '')
      setLogoVersao(unitToEdit.logo_versao || '')
      setColor(unitToEdit.color)
    } else {
      setName('')
      setShortName('')
      setLogoUrl('')
      setLogoVersao('')
      setColor('bg-orange-500')
    }
    setSelectedFile(null)
    setPreviewUrl('')
  }, [unitToEdit, open])

  const handleSave = async () => {
    setIsSaving(true)
    try {
      let finalUrl = logoUrl
      let finalVersao = logoVersao

      if (selectedFile) {
        finalUrl = await uploadFileToCloud(selectedFile, name)
        finalVersao = new Date().toISOString()
      } else if (!logoUrl && unitToEdit?.logo_url) {
        finalVersao = new Date().toISOString()
      }

      const unitData = {
        name,
        shortName,
        color,
        logo_url: finalUrl,
        logo_versao: finalVersao || new Date().toISOString(),
      }

      if (unitToEdit) {
        await updateUnit(unitToEdit.id, unitData)
      } else {
        await addUnit(unitData)
      }
      onOpenChange(false)
    } finally {
      setIsSaving(false)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('O arquivo deve ter no máximo 5MB.')
        if (fileInputRef.current) fileInputRef.current.value = ''
        return
      }

      const reader = new FileReader()
      reader.onloadend = () => {
        const img = new Image()
        img.onload = () => {
          const canvas = document.createElement('canvas')
          let width = img.width
          let height = img.height
          const MAX_SIZE = 400

          if (width > height) {
            if (width > MAX_SIZE) {
              height *= MAX_SIZE / width
              width = MAX_SIZE
            }
          } else {
            if (height > MAX_SIZE) {
              width *= MAX_SIZE / height
              height = MAX_SIZE
            }
          }

          canvas.width = width
          canvas.height = height

          const ctx = canvas.getContext('2d')
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height)
            canvas.toBlob(
              (blob) => {
                if (blob) {
                  const newFile = new File([blob], file.name.replace(/\.[^/.]+$/, '.webp'), {
                    type: 'image/webp',
                  })
                  setSelectedFile(newFile)
                  setPreviewUrl(URL.createObjectURL(blob))
                }
              },
              'image/webp',
              0.8,
            )
          } else {
            setSelectedFile(file)
            setPreviewUrl(URL.createObjectURL(file))
          }
        }
        img.src = reader.result as string
      }
      reader.readAsDataURL(file)
    }
  }

  const handleRemoveLogo = () => {
    setLogoUrl('')
    setLogoVersao(new Date().toISOString())
    setSelectedFile(null)
    setPreviewUrl('')
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="border-t-4 border-t-orange-500">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-black dark:text-white">
            {unitToEdit ? 'Editar Unidade' : 'Nova Unidade'}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Nome da Unidade</Label>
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
            <Label>Logomarca na Nuvem</Label>
            <div className="flex items-center gap-4">
              {previewUrl || logoUrl ? (
                <div className="w-16 h-16 rounded-md border border-slate-200 overflow-hidden bg-white flex-shrink-0 relative group">
                  {previewUrl ? (
                    <img
                      src={previewUrl}
                      alt="Preview"
                      className="w-full h-full object-contain p-1"
                    />
                  ) : (
                    <CloudImage
                      src={logoUrl}
                      version={logoVersao}
                      fallbackText={shortName}
                      className="w-full h-full object-contain p-1"
                    />
                  )}
                  <button
                    type="button"
                    onClick={handleRemoveLogo}
                    className="absolute inset-0 bg-black/50 text-white opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
                    title="Remover logo"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              ) : (
                <div className="w-16 h-16 rounded-md border border-dashed border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 flex items-center justify-center flex-shrink-0">
                  <ImageIcon className="w-6 h-6 text-slate-400 dark:text-zinc-500" />
                </div>
              )}
              <div className="flex-1">
                <Input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png, image/jpeg, image/jpg, image/webp"
                  onChange={handleFileChange}
                  className="cursor-pointer file:cursor-pointer file:bg-orange-50 file:text-orange-600 file:border-0 file:rounded-md file:px-3 file:py-1 file:mr-3 file:font-medium hover:file:bg-orange-100 dark:file:bg-orange-950/30 dark:file:text-orange-400 dark:hover:file:bg-orange-900/50"
                />
                <p className="text-xs text-muted-foreground mt-1.5">
                  Formatos: PNG, JPG, WEBP. Tamanho máx: 5MB. Sincronizado automaticamente.
                </p>
              </div>
            </div>
          </div>
          <Button
            onClick={handleSave}
            disabled={!name || !shortName || isSaving}
            className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold mt-4 disabled:bg-orange-300 dark:disabled:bg-orange-800"
          >
            {isSaving ? 'Sincronizando...' : 'Salvar Unidade'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
