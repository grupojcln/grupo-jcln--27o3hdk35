import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import useAuthStore from '@/stores/useAuthStore'
import useSettingsStore from '@/stores/useSettingsStore'
import { useToast } from '@/hooks/use-toast'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Label } from '@/components/ui/label'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const { login } = useAuthStore()
  const { users, appLogo, isLoading } = useSettingsStore()
  const { toast } = useToast()
  const navigate = useNavigate()

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    if (isLoading) return

    const foundUser = users.find((u) => u.email.toLowerCase() === email.toLowerCase())

    if (!foundUser) {
      toast({
        title: 'Acesso Negado',
        description: 'E-mail não encontrado.',
        variant: 'destructive',
      })
      return
    }

    if (foundUser.password && foundUser.password !== password) {
      toast({ title: 'Acesso Negado', description: 'Senha incorreta.', variant: 'destructive' })
      return
    }

    if (foundUser.status === 'pending') {
      toast({
        title: 'Acesso Negado',
        description: 'Sua conta está aguardando aprovação.',
        variant: 'destructive',
      })
      return
    }

    if (foundUser.status === 'rejected') {
      toast({
        title: 'Acesso Negado',
        description: 'Sua solicitação foi recusada.',
        variant: 'destructive',
      })
      return
    }

    login({ id: foundUser.id, name: foundUser.name, email: foundUser.email })
    navigate('/')
  }

  const supabaseUrl =
    import.meta.env.VITE_SUPABASE_URL || 'https://buyccdbbcpjsxlmdzhor.supabase.co'
  const defaultLogo = `${supabaseUrl}/storage/v1/object/public/logos/app_logo.png`

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-black p-4 animate-fade-in">
      <Card className="w-full max-w-md shadow-lg border-t-4 border-t-primary dark:bg-zinc-950">
        <CardHeader className="text-center space-y-2">
          <div className="w-20 h-20 mx-auto mb-2 rounded-xl overflow-hidden border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm flex items-center justify-center">
            <img
              src={appLogo || defaultLogo}
              alt="Grupo JCLN Logo"
              className="w-full h-full object-contain p-2"
              onError={(e) => {
                if (e.currentTarget.src !== defaultLogo) {
                  e.currentTarget.src = defaultLogo
                } else {
                  e.currentTarget.style.display = 'none'
                  if (e.currentTarget.nextElementSibling) {
                    ;(e.currentTarget.nextElementSibling as HTMLElement).style.display = 'flex'
                  }
                }
              }}
            />
            <div className="hidden w-full h-full items-center justify-center text-primary font-bold text-3xl">
              J
            </div>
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
              />
            </div>
            <Button
              type="submit"
              disabled={isLoading}
              className="w-full font-semibold mt-4 text-white"
            >
              {isLoading ? 'Conectando à Nuvem...' : 'Entrar'}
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
