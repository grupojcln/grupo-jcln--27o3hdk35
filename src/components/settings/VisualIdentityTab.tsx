import { useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Upload, Trash2, Image as ImageIcon } from 'lucide-react'
import useSettingsStore from '@/stores/useSettingsStore'
import { Label } from '@/components/ui/label'

const resizeImage = (file: File, maxWidth: number, maxHeight: number): Promise<string> => {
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
        resolve(canvas.toDataURL('image/webp', 0.8))
      }
      img.onerror = (error) => reject(error)
    }
    reader.onerror = (error) => reject(error)
  })
}

export function VisualIdentityTab() {
  const { appLogo, setAppLogo } = useSettingsStore()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleAppLogoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      try {
        const resized = await resizeImage(file, 512, 512)
        setAppLogo(resized)
      } catch (error) {
        console.error('Error resizing image', error)
      }
    }
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="bg-white dark:bg-zinc-900 p-6 rounded-lg border border-slate-200 dark:border-zinc-800 shadow-sm">
        <h3 className="text-lg font-bold text-black dark:text-white flex items-center gap-2 mb-4">
          <ImageIcon className="w-5 h-5 text-orange-500" />
          Identidade Visual
        </h3>

        <div className="space-y-6">
          <div className="flex flex-col gap-3">
            <Label>Logo do Sistema</Label>
            <p className="text-sm text-muted-foreground">
              Faça o upload da logomarca que será exibida no menu lateral e login. Recomendamos
              imagens quadradas no formato PNG, JPG ou WEBP.
            </p>

            <div className="flex items-center gap-6 mt-2">
              <div className="w-24 h-24 rounded-lg border-2 border-dashed border-slate-300 dark:border-zinc-700 flex items-center justify-center bg-slate-50 dark:bg-zinc-800/50 overflow-hidden relative group shrink-0">
                {appLogo ? (
                  <img
                    src={appLogo}
                    alt="Logo do Sistema"
                    className="w-full h-full object-contain p-2"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-black flex items-center justify-center text-orange-500 border-2 border-orange-500 text-xl font-bold">
                    J
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <input
                  type="file"
                  accept="image/png, image/jpeg, image/webp"
                  className="hidden"
                  ref={fileInputRef}
                  onChange={handleAppLogoChange}
                />
                <Button
                  onClick={() => fileInputRef.current?.click()}
                  variant="outline"
                  className="bg-white dark:bg-zinc-900"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Carregar Nova Logo
                </Button>

                {appLogo && (
                  <Button
                    onClick={() => setAppLogo(null)}
                    variant="ghost"
                    className="text-rose-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Remover Logo
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
