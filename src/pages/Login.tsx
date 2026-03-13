import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/hooks/use-auth'
import useSettingsStore from '@/stores/useSettingsStore'
import { useToast } from '@/hooks/use-toast'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { CloudImage } from '@/components/ui/cloud-image'
import { Loader2 } from 'lucide-react'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { signIn, user, profile } = useAuth()
  const { appLogo } = useSettingsStore()
  const { toast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    if (user && profile?.is_active) {
      navigate('/')
    }
  }, [user, profile, navigate])

  useEffect(() => {
    if (location.state?.accountPending) {
      toast({
        title: 'Acesso Pendente',
        description:
          'Sua conta está aguardando aprovação do administrador. Por favor, tente novamente mais tarde.',
        variant: 'default',
      })
      // Clear state to prevent toast on refresh
      window.history.replaceState({}, document.title)
    }
  }, [location, toast])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isSubmitting) return
    setIsSubmitting(true)

    const { error } = await signIn(email, password)
    setIsSubmitting(false)

    if (error) {
      const isInactiveError =
        error.message ===
        'Sua conta está aguardando aprovação do administrador. Por favor, tente novamente mais tarde.'

      if (isInactiveError) {
        toast({
          title: 'Acesso Pendente',
          description: error.message,
          variant: 'default',
        })
      } else {
        toast({
          title: 'Acesso Negado',
          description:
            error.message?.toLowerCase().includes('invalid login') ||
            error.message?.toLowerCase().includes('invalid credentials')
              ? 'E-mail ou senha incorretos.'
              : 'Ocorreu um erro ao tentar entrar. Tente novamente.',
          variant: 'destructive',
        })
      }
      return
    }

    navigate('/')
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-black p-4 animate-fade-in">
      <Card className="w-full max-w-md shadow-lg border-t-4 border-t-primary dark:bg-zinc-950">
        <CardHeader className="text-center space-y-2">
          <div className="w-20 h-20 mx-auto mb-2 rounded-xl overflow-hidden border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm flex items-center justify-center">
            {appLogo ? (
              <CloudImage
                src={appLogo}
                fallbackText="J"
                className="w-full h-full object-contain p-2"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-primary font-bold text-3xl">
                J
              </div>
            )}
          </div>
          <CardTitle className="text-2xl font-bold">GRUPO JCLN</CardTitle>
          <CardDescription>Acesse a plataforma de gestão financeira.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2 text-left">
              <Label htmlFor="email">E-mail de Acesso</Label>
              <Input
                id="email"
                type="email"
                placeholder="exemplo@grupojcln.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={isSubmitting}
              />
            </div>
            <div className="space-y-2 text-left">
              <Label htmlFor="password">Senha</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={isSubmitting}
              />
            </div>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full font-semibold mt-4 text-white"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Autenticando...
                </>
              ) : (
                'Entrar'
              )}
            </Button>
            <div className="text-center text-sm text-slate-500 pt-4">
              Não possui conta?{' '}
              <Link to="/register" className="text-primary hover:underline font-medium">
                Registrar colaborador
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
