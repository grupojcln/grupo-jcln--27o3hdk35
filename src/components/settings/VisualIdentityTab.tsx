import { useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Upload, Trash2, Image as ImageIcon } from 'lucide-react'
import useSettingsStore from '@/stores/useSettingsStore'
import { Label } from '@/components/ui/label'

export function VisualIdentityTab() {
  const { appLogo, setAppLogo } = useSettingsStore()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setAppLogo(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  return (
    <div className="space-y-4 animate-fade-in-up">
      <div className="bg-white dark:bg-zinc-900 p-6 rounded-lg border border-slate-200 dark:border-zinc-800 shadow-sm">
        <h3 className="text-lg font-bold text-black dark:text-white flex items-center gap-2 mb-4">
          <ImageIcon className="w-5 h-5 text-orange-500" />
          Identidade Visual
        </h3>

        <div className="space-y-6">
          <div className="flex flex-col gap-3">
            <Label>Logo do Sistema</Label>
            <p className="text-sm text-muted-foreground">
              Faça o upload da logomarca que será exibida no menu lateral. Recomendamos imagens
              quadradas no formato PNG, JPG ou SVG.
            </p>

            <div className="flex items-center gap-6 mt-2">
              <div className="w-24 h-24 rounded-lg border-2 border-dashed border-slate-300 dark:border-zinc-700 flex items-center justify-center bg-slate-50 dark:bg-zinc-800/50 overflow-hidden relative group">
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
                  accept="image/png, image/jpeg, image/svg+xml"
                  className="hidden"
                  ref={fileInputRef}
                  onChange={handleFileChange}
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
