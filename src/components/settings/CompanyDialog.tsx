import { useEffect, useState, useRef } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Upload, Trash2, Building2 } from 'lucide-react'
import useSettingsStore from '@/stores/useSettingsStore'
import { Unit } from '@/types'
import { supabase } from '@/lib/supabase/client'
import { CloudImage } from '@/components/ui/cloud-image'
import { useToast } from '@/hooks/use-toast'

interface CompanyDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  unitToEdit: Unit | null
}

const sanitizeFilename = (name: string) => {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // remove diacritics/accents
    .replace(/\s+/g, '_') // replace spaces with underscores
    .replace(/[^a-zA-Z0-9-_]/g, '') // remove non-alphanumeric chars to prevent InvalidKey error
    .toLowerCase()
}

export function CompanyDialog({ open, onOpenChange, unitToEdit }: CompanyDialogProps) {
  const { addUnit, updateUnit } = useSettingsStore()
  const { toast } = useToast()

  const [name, setName] = useState('')
  const [shortName, setShortName] = useState('')
  const [color, setColor] = useState('#f97316')
  const [logoUrl, setLogoUrl] = useState<string | null>(null)
  const [logoVersao, setLogoVersao] = useState<string | null>(null)

  const [isUploading, setIsUploading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setName(unitToEdit?.name || '')
    setShortName(unitToEdit?.shortName || '')
    setColor(unitToEdit?.color || '#f97316')
    setLogoUrl(unitToEdit?.logo_url || null)
    setLogoVersao(unitToEdit?.logo_versao || null)
  }, [unitToEdit, open])

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      setIsUploading(true)

      const fileExt = file.name.split('.').pop()
      const sanitizedName = sanitizeFilename(shortName || 'unit')
      const fileName = `logo_${sanitizedName}_${Date.now()}.${fileExt}`

      const { error: uploadError } = await supabase.storage
        .from('logos')
        .upload(fileName, file, { upsert: true })

      if (uploadError) throw uploadError

      const { data: publicUrlData } = supabase.storage.from('logos').getPublicUrl(fileName)

      setLogoUrl(publicUrlData.publicUrl)
      setLogoVersao(Date.now().toString())

      toast({
        title: 'Logo carregada',
        description: 'A logo foi enviada com sucesso.',
      })
    } catch (error: any) {
      console.error('Error uploading logo:', error)
      toast({
        title: 'Erro no upload',
        description: error.message || 'Não foi possível enviar a logo.',
        variant: 'destructive',
      })
    } finally {
      setIsUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name || !shortName) return

    try {
      setIsSubmitting(true)
      const data = {
        name,
        shortName,
        color,
        logo_url: logoUrl,
        logo_versao: logoVersao,
      }

      if (unitToEdit) {
        await updateUnit(unitToEdit.id, data)
        toast({ title: 'Unidade atualizada', description: 'As alterações foram salvas.' })
      } else {
        await addUnit(data)
        toast({ title: 'Unidade criada', description: 'A nova unidade foi cadastrada.' })
      }
      onOpenChange(false)
    } catch (error) {
      toast({
        title: 'Erro ao salvar',
        description: 'Ocorreu um erro ao salvar a unidade.',
        variant: 'destructive',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-orange-500" />
            {unitToEdit ? 'Editar Unidade' : 'Nova Unidade'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nome da Unidade *</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="shortName">Sigla / Curto *</Label>
              <Input
                id="shortName"
                value={shortName}
                onChange={(e) => setShortName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="color">Cor Tema</Label>
              <div className="flex gap-2">
                <Input
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="w-12 p-1 px-2 cursor-pointer h-10"
                />
                <Input
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="flex-1 uppercase font-mono"
                />
              </div>
            </div>
          </div>

          <div className="space-y-2 pt-2">
            <Label>Logo da Unidade</Label>
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-md border border-slate-200 dark:border-zinc-800 flex items-center justify-center bg-slate-50 dark:bg-zinc-900 overflow-hidden shrink-0 relative">
                {logoUrl ? (
                  <CloudImage
                    src={logoUrl}
                    version={logoVersao || undefined}
                    fallbackText={shortName}
                    className="w-full h-full object-contain p-1"
                  />
                ) : (
                  <span className="text-xl font-bold text-slate-300">
                    {shortName?.charAt(0) || '?'}
                  </span>
                )}
                {isUploading && (
                  <div className="absolute inset-0 bg-white/70 dark:bg-black/70 flex items-center justify-center">
                    <div className="w-4 h-4 border-2 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
                  </div>
                )}
              </div>
              <div className="flex flex-col gap-2 flex-1">
                <input
                  type="file"
                  accept="image/png, image/jpeg, image/webp"
                  className="hidden"
                  ref={fileInputRef}
                  onChange={handleLogoUpload}
                  disabled={!shortName || isUploading}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={!shortName || isUploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  {isUploading ? 'Enviando...' : 'Fazer Upload'}
                </Button>
                {logoUrl && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="text-rose-500 h-8"
                    onClick={() => {
                      setLogoUrl(null)
                      setLogoVersao(null)
                    }}
                  >
                    <Trash2 className="w-4 h-4 mr-2" /> Remover
                  </Button>
                )}
              </div>
            </div>
          </div>

          <DialogFooter className="pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              className="bg-orange-500 hover:bg-orange-600 text-white"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Salvando...' : 'Salvar Unidade'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
