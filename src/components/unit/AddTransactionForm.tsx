import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import useFinanceStore from '@/stores/useFinanceStore'
import { useAuth } from '@/hooks/use-auth'
import useLogStore from '@/stores/useLogStore'
import { useToast } from '@/hooks/use-toast'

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
        description: 'Transação registrada com sucesso.',
      })
      onSuccess()
    } catch (e) {
      toast({
        title: 'Erro',
        description: 'Falha ao registrar transação.',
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
        />
      </div>
      <div className="space-y-2">
        <Label>Data</Label>
        <Input type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
      </div>
      <div className="space-y-2">
        <Label>{type === 'revenue' ? 'Origem' : 'Fornecedor'}</Label>
        <Input
          value={entity}
          onChange={(e) => setEntity(e.target.value)}
          placeholder={type === 'revenue' ? 'Ex: Cliente' : 'Ex: Fornecedor XYZ'}
        />
      </div>
      <div className="pt-2 flex justify-end">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Salvando...' : 'Salvar Transação'}
        </Button>
      </div>
    </form>
  )
}
