import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { ShieldAlert, AlertTriangle, Loader2 } from 'lucide-react'
import { useAuth } from '@/hooks/use-auth'
import { supabase } from '@/lib/supabase/client'
import { useToast } from '@/hooks/use-toast'
import useFinanceStore from '@/stores/useFinanceStore'
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
} from '@/components/ui/alert-dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export function SystemResetTab() {
  const { user } = useAuth()
  const { toast } = useToast()
  const { fetchData } = useFinanceStore()

  const [isOpen, setIsOpen] = useState(false)
  const [step, setStep] = useState(1) // 1: confirm, 2: password
  const [password, setPassword] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)

  const handleOpen = () => {
    setStep(1)
    setPassword('')
    setIsOpen(true)
  }

  const handleNextStep = () => {
    setStep(2)
  }

  const handleReset = async () => {
    if (!password) return
    setIsProcessing(true)

    try {
      // 1. Verify password using Supabase Auth
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: user?.email || '',
        password,
      })

      if (authError) {
        toast({
          title: 'Senha incorreta',
          description: 'A senha informada está incorreta. Tente novamente.',
          variant: 'destructive',
        })
        setIsProcessing(false)
        return
      }

      // 2. Call RPC to clear data securely
      const { error: rpcError } = await supabase.rpc('reset_system_data')

      if (rpcError) {
        throw new Error(rpcError.message)
      }

      // 3. Reload data in frontend state
      await fetchData()

      toast({
        title: 'Sistema Resetado',
        description: 'Sistema resetado com sucesso. Todos os dados foram apagados.',
        className: 'border-emerald-500',
      })

      setIsOpen(false)
    } catch (error: any) {
      toast({
        title: 'Erro ao resetar',
        description: error.message || 'Não foi possível resetar o sistema.',
        variant: 'destructive',
      })
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="bg-rose-50 dark:bg-rose-950/20 p-6 rounded-lg border border-rose-200 dark:border-rose-900/50 shadow-sm">
        <div className="flex flex-col items-center text-center max-w-2xl mx-auto py-4">
          <div className="w-16 h-16 bg-rose-100 dark:bg-rose-900/30 rounded-full flex items-center justify-center mb-4">
            <ShieldAlert className="w-8 h-8 text-rose-600 dark:text-rose-500" />
          </div>
          <h3 className="text-xl font-bold text-rose-700 dark:text-rose-400 mb-2">
            Reset de Dados do Sistema
          </h3>
          <p className="text-slate-700 dark:text-slate-300 mb-6">
            Esta área é estritamente restrita a administradores. Ao prosseguir,{' '}
            <strong>absolutamente todas as transações</strong> (receitas, despesas e rateios) de{' '}
            <strong>todas as unidades</strong> serão excluídas permanentemente do banco de dados.
          </p>

          <div className="bg-white dark:bg-zinc-900 p-4 rounded-md border border-rose-200 dark:border-rose-800 w-full mb-6 text-left">
            <h4 className="font-semibold text-rose-700 dark:text-rose-400 flex items-center gap-2 mb-2">
              <AlertTriangle className="w-4 h-4" />
              Atenção: Ação Irreversível
            </h4>
            <ul className="list-disc list-inside text-sm text-slate-600 dark:text-slate-400 space-y-1 ml-2">
              <li>O saldo de todas as unidades será zerado.</li>
              <li>O histórico de relatórios passados não poderá ser recuperado.</li>
              <li>Recomenda-se exportar os relatórios antes de executar esta ação.</li>
              <li>
                As unidades, usuários e contatos <strong>não</strong> serão excluídos.
              </li>
            </ul>
          </div>

          <Button
            onClick={handleOpen}
            variant="destructive"
            size="lg"
            className="font-bold w-full sm:w-auto"
          >
            Apagar Todos os Dados Financeiros
          </Button>
        </div>
      </div>

      <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
        <AlertDialogContent>
          {step === 1 ? (
            <>
              <AlertDialogHeader>
                <AlertDialogTitle className="text-rose-600 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5" />
                  Confirmação de Segurança
                </AlertDialogTitle>
                <AlertDialogDescription className="text-base text-slate-700 dark:text-slate-300">
                  Tem certeza que deseja resetar o sistema? Esta ação é irreversível e apagará{' '}
                  <strong>TODAS as transações</strong> de <strong>todas as unidades</strong>.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <Button onClick={handleNextStep} variant="destructive">
                  Sim, resetar
                </Button>
              </AlertDialogFooter>
            </>
          ) : (
            <>
              <AlertDialogHeader>
                <AlertDialogTitle>Verificação de Identidade</AlertDialogTitle>
                <AlertDialogDescription>
                  Para concluir esta operação, digite sua senha de login.
                </AlertDialogDescription>
              </AlertDialogHeader>

              <div className="py-4">
                <Label htmlFor="password">Senha do Administrador</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Digite sua senha"
                  className="mt-2"
                  autoFocus
                />
              </div>

              <AlertDialogFooter>
                <AlertDialogCancel onClick={() => setStep(1)} disabled={isProcessing}>
                  Voltar
                </AlertDialogCancel>
                <Button
                  onClick={handleReset}
                  variant="destructive"
                  disabled={!password || isProcessing}
                >
                  {isProcessing ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                  Confirmar Reset
                </Button>
              </AlertDialogFooter>
            </>
          )}
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
