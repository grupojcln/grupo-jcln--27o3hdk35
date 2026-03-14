import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import useFinanceStore from '@/stores/useFinanceStore'
import { useAuth } from '@/hooks/use-auth'
import useLogStore from '@/stores/useLogStore'
import { useToast } from '@/hooks/use-toast'
import { Loader2 } from 'lucide-react'

interface AddTransactionFormProps {
  unitId: string
  type: 'revenue' | 'expense'
  onSuccess: () => void
}

export function AddTransactionForm({ unitId, type, onSuccess }: AddTransactionFormProps) {
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [entity, setEntity] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { addTransaction } = useFinanceStore()
  const { addLog } = useLogStore()
  const { profile } = useAuth()
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const numAmount = parseFloat(amount.replace(',', '.'))
    if (isNaN(numAmount) || numAmount <= 0) {
      toast({
        title: 'Valor inválido',
        description: 'Informe um valor maior que zero.',
        variant: 'destructive',
      })
      return
    }

    setIsSubmitting(true)
    try {
      await addTransaction({
        unitId,
        type,
        amount: numAmount,
        date,
        description,
        ...(type === 'revenue' ? { origin: entity } : { supplier: entity }),
      })

      await addLog({
        userId: profile?.id || 'unknown',
        userName: profile?.name || 'Unknown',
        action: `Registrou ${type === 'revenue' ? 'recebimento' : 'despesa'} de R$ ${numAmount.toFixed(2)}`,
        unitId,
      })

      toast({
        title: 'Sucesso',
        description: 'Transação registrada e sincronizada com sucesso.',
        className: type === 'revenue' ? 'border-emerald-500' : 'border-rose-500',
      })
      onSuccess()
    } catch (e: any) {
      toast({
        title: 'Erro de Conexão',
        description:
          e.message ||
          'Falha ao registrar transação no banco de dados. Verifique sua conexão e tente novamente.',
        variant: 'destructive',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 pt-4">
      <div className="space-y-2">
        <Label>Descrição</Label>
        <Input
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Ex: Vendas do dia"
          disabled={isSubmitting}
        />
      </div>
      <div className="space-y-2">
        <Label>Valor (R$)</Label>
        <Input
          type="number"
          step="0.01"
          required
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="0.00"
          disabled={isSubmitting}
        />
      </div>
      <div className="space-y-2">
        <Label>Data</Label>
        <Input
          type="date"
          required
          value={date}
          onChange={(e) => setDate(e.target.value)}
          disabled={isSubmitting}
        />
      </div>
      <div className="space-y-2">
        <Label>{type === 'revenue' ? 'Origem' : 'Fornecedor'}</Label>
        <Input
          value={entity}
          onChange={(e) => setEntity(e.target.value)}
          placeholder={type === 'revenue' ? 'Ex: Cliente' : 'Ex: Fornecedor XYZ'}
          disabled={isSubmitting}
        />
      </div>
      <div className="pt-4 flex justify-end">
        <Button
          type="submit"
          disabled={isSubmitting}
          className={
            type === 'revenue'
              ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
              : 'bg-rose-600 hover:bg-rose-700 text-white'
          }
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Salvando...
            </>
          ) : (
            'Salvar Transação'
          )}
        </Button>
      </div>
    </form>
  )
}
