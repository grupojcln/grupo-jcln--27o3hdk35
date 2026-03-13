import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/use-auth'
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
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { signUp } = useAuth()
  const { appLogo } = useSettingsStore()
  const { toast } = useToast()
  const navigate = useNavigate()

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isSubmitting) return
    setIsSubmitting(true)

    const { error } = await signUp(email, password, name)
    setIsSubmitting(false)

    if (error) {
      let errorMessage = 'Ocorreu um erro ao realizar o cadastro. Tente novamente mais tarde.'
      const lowerCaseError = error.message.toLowerCase()

      if (lowerCaseError.includes('rate limit')) {
        errorMessage =
          'Muitas tentativas de cadastro em curto período. Por favor, aguarde alguns minutos e tente novamente.'
      } else if (
        lowerCaseError.includes('already registered') ||
        lowerCaseError.includes('user already exists')
      ) {
        errorMessage = 'Este e-mail já está cadastrado no sistema.'
      }

      toast({
        title: 'Erro de Cadastro',
        description: errorMessage,
        variant: 'destructive',
      })
      return
    }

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
              <img src={appLogo} alt="Logo do App" className="w-full h-full object-contain p-2" />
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
              disabled={isSubmitting}
              className="w-full font-semibold mt-4 text-white"
            >
              {isSubmitting ? 'Conectando...' : 'Criar Solicitação de Acesso'}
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
