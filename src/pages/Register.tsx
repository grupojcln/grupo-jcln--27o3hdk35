import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { useAuth } from '@/hooks/use-auth'
import useSettingsStore from '@/stores/useSettingsStore'
import { useToast } from '@/hooks/use-toast'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Loader2, CheckCircle } from 'lucide-react'

const registerSchema = z.object({
  name: z.string().min(3, 'O nome deve ter pelo menos 3 caracteres'),
  email: z.string().email('Digite um e-mail válido'),
  password: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres'),
})

type RegisterFormValues = z.infer<typeof registerSchema>

export default function Register() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const isMounted = useRef(true)

  const { signUp } = useAuth()
  const { appLogo } = useSettingsStore()
  const { toast } = useToast()

  useEffect(() => {
    isMounted.current = true
    return () => {
      isMounted.current = false
    }
  }, [])

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
    },
  })

  const onSubmit = async (data: RegisterFormValues) => {
    if (isSubmitting) return
    setIsSubmitting(true)

    try {
      // Passing data.name to signUp to correctly populate the metadata
      // which handles the insertion into the public.profiles table
      const { error } = await signUp(data.email, data.password, data.name)

      if (!isMounted.current) return

      if (error) {
        let errorMessage = 'Ocorreu um erro ao realizar o cadastro. Tente novamente mais tarde.'
        const lowerCaseError = error.message?.toLowerCase() || ''

        if (
          lowerCaseError.includes('rate limit') ||
          lowerCaseError.includes('too many requests') ||
          error.status === 429 ||
          error.code === 'too_many_requests' ||
          error.code === 'email_rate_limit_exceeded' ||
          error.code === 'over_email_send_rate_limit'
        ) {
          errorMessage =
            'Limite de tentativas excedido. Por favor, aguarde alguns minutos antes de tentar novamente ou verifique se já recebeu o e-mail de confirmação.'
        } else if (
          lowerCaseError.includes('already registered') ||
          lowerCaseError.includes('user already exists') ||
          error.code === 'user_already_exists'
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

      setIsSuccess(true)
      toast({
        title: 'Cadastro Realizado',
        description: 'Sua conta foi criada com sucesso.',
      })
    } catch (err: any) {
      if (!isMounted.current) return
      toast({
        title: 'Erro Inesperado',
        description: err?.message || 'Ocorreu um erro crítico ao tentar cadastrar.',
        variant: 'destructive',
      })
    } finally {
      if (isMounted.current) {
        setIsSubmitting(false)
      }
    }
  }

  if (isSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-black p-4 animate-fade-in-up">
        <Card className="w-full max-w-md shadow-lg border-t-4 border-t-primary dark:bg-zinc-950 text-center">
          <CardHeader>
            <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8" />
            </div>
            <CardTitle className="text-2xl font-bold">Cadastro Realizado</CardTitle>
            <CardDescription className="text-base mt-2">
              Sua conta foi criada com sucesso! Verifique seu e-mail para confirmar o cadastro e
              aguarde a aprovação de acesso pelo administrador.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full font-semibold">
              <Link to="/login">Voltar para o Login</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-black p-4 animate-fade-in-up">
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
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem className="text-left">
                    <FormLabel>Nome Completo</FormLabel>
                    <FormControl>
                      <Input placeholder="Ex: João da Silva" disabled={isSubmitting} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem className="text-left">
                    <FormLabel>E-mail Institucional</FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        placeholder="exemplo@grupojcln.com"
                        disabled={isSubmitting}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem className="text-left">
                    <FormLabel>Senha</FormLabel>
                    <FormControl>
                      <Input type="password" disabled={isSubmitting} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full font-semibold mt-4 text-white"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processando...
                  </>
                ) : (
                  'Criar Solicitação de Acesso'
                )}
              </Button>
              <div className="text-center text-sm text-slate-500 pt-4">
                Já possui conta?{' '}
                <Link to="/login" className="text-primary hover:underline font-medium">
                  Fazer login
                </Link>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  )
}
