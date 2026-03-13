import { useState, useEffect, useRef } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import useSettingsStore from '@/stores/useSettingsStore'
import { Unit } from '@/types'
import { CloudImage } from '@/components/ui/cloud-image'
import { Upload, Trash2, Building2 } from 'lucide-react'
import { uploadFileToCloud } from '@/lib/cloudStorage'
import { supabase } from '@/lib/supabase/client'

const resizeImageToBlob = (file: File, maxWidth: number, maxHeight: number): Promise<Blob> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = (event) => {
      const img = new Image()
      img.src = event.target?.result as string
      img.onload = () => {
        const canvas = document.createElement('canvas')
        let width = img.width
        let height = img.height

        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width)
            width = maxWidth
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height)
            height = maxHeight
          }
        }

        canvas.width = width
        canvas.height = height

        const ctx = canvas.getContext('2d')
        ctx?.drawImage(img, 0, 0, width, height)

        canvas.toBlob(
          (blob) => {
            if (blob) resolve(blob)
            else reject(new Error('Canvas to Blob failed'))
          },
          'image/webp',
          0.8,
        )
      }
      img.onerror = (error) => reject(error)
    }
    reader.onerror = (error) => reject(error)
  })
}

interface CompanyDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  unitToEdit: Unit | null
}

export function CompanyDialog({ open, onOpenChange, unitToEdit }: CompanyDialogProps) {
  const { addUnit, updateUnit } = useSettingsStore()
  const [formData, setFormData] = useState<Partial<Unit>>({
    name: '',
    shortName: '',
    color: '#f97316',
    logo_url: '',
    logo_versao: '',
  })
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (unitToEdit) {
      setFormData({ ...unitToEdit })
    } else {
      setFormData({
        name: '',
        shortName: '',
        color: '#f97316',
        logo_url: '',
        logo_versao: '',
      })
    }
  }, [unitToEdit, open])

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      setIsUploading(true)
      const resizedBlob = await resizeImageToBlob(file, 256, 256)
      const safeName = formData.shortName
        ? formData.shortName.toLowerCase().replace(/\s+/g, '_')
        : 'unit_logo'

      const fileName = `logo_${safeName}_${Date.now()}.webp`
      let url = ''

      try {
        const { error } = await supabase.storage.from('logos').upload(fileName, resizedBlob, {
          contentType: 'image/webp',
          upsert: true,
        })
        if (error) throw error

        const { data } = supabase.storage.from('logos').getPublicUrl(fileName)
        url = data.publicUrl
      } catch (err) {
        console.error('Supabase storage upload failed, falling back to local simulation', err)
        url = await uploadFileToCloud(resizedBlob, fileName)
      }

      setFormData((prev) => ({
        ...prev,
        logo_url: url,
        logo_versao: Date.now().toString(),
      }))
    } catch (error) {
      console.error('Error uploading logo', error)
    } finally {
      setIsUploading(false)
    }
  }

  const handleRemoveLogo = () => {
    setFormData((prev) => ({
      ...prev,
      logo_url: '',
      logo_versao: '',
    }))
  }

  const handleSave = async () => {
    if (!formData.name || !formData.shortName) return

    if (unitToEdit) {
      await updateUnit(unitToEdit.id, formData)
    } else {
      await addUnit(formData as Omit<Unit, 'id'>)
    }
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-orange-500" />
            {unitToEdit ? 'Editar Unidade' : 'Nova Unidade'}
          </DialogTitle>
          <DialogDescription>
            Configure os dados e a identidade visual desta unidade.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="flex flex-col gap-3">
            <Label>Logomarca da Unidade</Label>
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-md border-2 border-dashed border-slate-300 dark:border-zinc-700 flex items-center justify-center bg-slate-50 dark:bg-zinc-800/50 overflow-hidden relative group shrink-0">
                {formData.logo_url ? (
                  <CloudImage
                    src={formData.logo_url}
                    version={formData.logo_versao}
                    fallbackText={formData.shortName?.charAt(0) || 'U'}
                    className="w-full h-full object-contain p-1"
                  />
                ) : (
                  <div
                    className="w-full h-full flex items-center justify-center text-xl font-bold text-slate-400"
                    style={{
                      backgroundColor: formData.color ? `${formData.color}20` : 'transparent',
                      color: formData.color,
                    }}
                  >
                    {formData.shortName?.charAt(0) || 'U'}
                  </div>
                )}
                {isUploading && (
                  <div className="absolute inset-0 bg-white/70 dark:bg-black/70 flex items-center justify-center">
                    <div className="w-4 h-4 border-2 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
                  </div>
                )}
              </div>
              <div className="flex flex-col gap-2">
                <input
                  type="file"
                  accept="image/png, image/jpeg, image/webp"
                  className="hidden"
                  ref={fileInputRef}
                  onChange={handleLogoUpload}
                />
                <Button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  variant="outline"
                  size="sm"
                  disabled={isUploading}
                  className="h-8 bg-white dark:bg-zinc-900"
                >
                  <Upload className="w-3 h-3 mr-2" />
                  {isUploading ? 'Enviando...' : 'Carregar Logo'}
                </Button>
                {formData.logo_url && (
                  <Button
                    type="button"
                    onClick={handleRemoveLogo}
                    variant="ghost"
                    size="sm"
                    disabled={isUploading}
                    className="text-rose-500 hover:text-rose-600 h-8 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                  >
                    <Trash2 className="w-3 h-3 mr-2" />
                    Remover
                  </Button>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="name">Nome da Unidade *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Ex: Restaurante Centro"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="shortName">Nome Curto / Sigla *</Label>
              <Input
                id="shortName"
                value={formData.shortName}
                onChange={(e) => setFormData({ ...formData, shortName: e.target.value })}
                placeholder="Ex: REST"
                maxLength={10}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="color">Cor de Destaque</Label>
              <div className="flex gap-2">
                <Input
                  id="color"
                  type="color"
                  value={formData.color}
                  onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                  className="w-10 h-9 p-1 cursor-pointer"
                />
                <Input
                  type="text"
                  value={formData.color}
                  onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                  className="flex-1 uppercase font-mono text-sm"
                  placeholder="#000000"
                />
              </div>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button
            onClick={handleSave}
            disabled={!formData.name || !formData.shortName || isUploading}
            className="bg-orange-500 hover:bg-orange-600 text-white"
          >
            Salvar Unidade
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
