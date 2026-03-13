import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import useSettingsStore from '@/stores/useSettingsStore'
import { useToast } from '@/hooks/use-toast'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Label } from '@/components/ui/label'

export default function Register() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const { addUser, users, appLogo, isLoading } = useSettingsStore()
  const { toast } = useToast()
  const navigate = useNavigate()

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isLoading) return

    if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      toast({
        title: 'Erro de Cadastro',
        description: 'Este e-mail já está em uso em nosso sistema.',
        variant: 'destructive',
      })
      return
    }

    await addUser({
      name,
      email,
      password,
      role: 'Administrador',
      status: 'pending',
      createdAt: new Date().toISOString(),
    })

    toast({
      title: 'Cadastro Realizado',
      description:
        'Seu cadastro foi realizado com sucesso e está aguardando aprovação do administrador.',
    })

    navigate('/login')
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-black p-4 animate-fade-in">
      <Card className="w-full max-w-md shadow-lg border-t-4 border-t-primary dark:bg-zinc-950">
        <CardHeader className="text-center space-y-2">
          {appLogo ? (
            <div className="w-20 h-20 mx-auto mb-2 rounded-xl overflow-hidden border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm">
              <img
                src={appLogo}
                alt="Grupo JCLN Logo"
                className="w-full h-full object-contain p-2"
              />
            </div>
          ) : (
            <div className="w-16 h-16 bg-black rounded-full flex items-center justify-center mx-auto mb-2 border-2 border-primary">
              <span className="text-primary font-bold text-3xl">J</span>
            </div>
          )}
          <CardTitle className="text-2xl font-bold">Registro de Colaborador</CardTitle>
          <CardDescription>Crie uma conta para acessar o sistema.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleRegister} className="space-y-4">
            <div className="space-y-2 text-left">
              <Label htmlFor="name">Nome Completo</Label>
              <Input
                id="name"
                placeholder="Ex: João da Silva"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2 text-left">
              <Label htmlFor="email">E-mail Institucional</Label>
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
                minLength={6}
              />
            </div>
            <Button
              type="submit"
              disabled={isLoading}
              className="w-full font-semibold mt-4 text-white"
            >
              {isLoading ? 'Conectando à Nuvem...' : 'Criar Solicitação de Acesso'}
            </Button>
            <div className="text-center text-sm text-slate-500 pt-4">
              Já possui conta?{' '}
              <Link to="/login" className="text-primary hover:underline font-medium">
                Fazer login
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
