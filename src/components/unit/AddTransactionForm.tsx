import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { useToast } from '@/hooks/use-toast'
import useFinanceStore from '@/stores/useFinanceStore'
import useLogStore from '@/stores/useLogStore'
import useAuthStore from '@/stores/useAuthStore'
import { formatCurrency } from '@/lib/format'

const getFormSchema = (type: 'revenue' | 'expense') =>
  z.object({
    amount: z.coerce.number().min(0.01, 'Valor deve ser maior que zero'),
    date: z.string().min(1, 'Data é obrigatória'),
    description: z.string().min(3, 'Descrição muito curta'),
    supplier:
      type === 'expense' ? z.string().min(2, 'Fornecedor é obrigatório') : z.string().optional(),
  })

interface Props {
  unitId: string
  type: 'revenue' | 'expense'
  onSuccess: () => void
}

export function AddTransactionForm({ unitId, type, onSuccess }: Props) {
  const { addTransaction } = useFinanceStore()
  const { addLog } = useLogStore()
  const { user } = useAuthStore()
  const { toast } = useToast()

  const formSchema = getFormSchema(type)
  type FormValues = z.infer<typeof formSchema>

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      amount: 0,
      date: new Date().toISOString().split('T')[0],
      description: '',
      supplier: '',
    },
  })

  function onSubmit(values: FormValues) {
    addTransaction({
      unitId,
      type,
      amount: values.amount,
      date: values.date,
      description: values.description,
      ...(type === 'expense' && values.supplier ? { supplier: values.supplier } : {}),
    })

    if (user) {
      addLog({
        userId: user.id,
        userName: user.name,
        action: 'create',
        description: `Transação Criada: ${values.description} no valor de ${formatCurrency(values.amount)}`,
      })
    }

    toast({
      title: 'Sucesso',
      description: `${type === 'revenue' ? 'Recebimento' : 'Despesa'} registrado(a) com sucesso!`,
      variant: 'default',
      className: type === 'revenue' ? 'border-emerald-500' : 'border-rose-500',
    })

    onSuccess()
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
        {type === 'expense' && (
          <FormField
            control={form.control}
            name="supplier"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Fornecedor</FormLabel>
                <FormControl>
                  <Input placeholder="Ex: Mercado Atacadão" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        )}
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                {type === 'revenue' ? 'Cód. Máquina PagBank / Origem' : 'Descrição do Pagamento'}
              </FormLabel>
              <FormControl>
                <Input
                  placeholder={type === 'revenue' ? 'Ex: PagBank 1234' : 'Ex: Compra de embalagens'}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="amount"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Valor (R$)</FormLabel>
                <FormControl>
                  <Input type="number" step="0.01" min="0" placeholder="0.00" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="date"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Data</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <div className="pt-4 flex justify-end">
          <Button
            type="submit"
            className={
              type === 'revenue'
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                : 'bg-rose-600 hover:bg-rose-700 text-white'
            }
          >
            Salvar Registro
          </Button>
        </div>
      </form>
    </Form>
  )
}
