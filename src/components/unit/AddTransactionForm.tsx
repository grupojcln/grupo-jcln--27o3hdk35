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

const formSchema = z.object({
  amount: z.coerce.number().min(0.01, 'Valor deve ser maior que zero'),
  date: z.string().min(1, 'Data é obrigatória'),
  description: z.string().min(3, 'Descrição muito curta'),
})

type FormValues = z.infer<typeof formSchema>

interface Props {
  unitId: string
  type: 'revenue' | 'expense'
  onSuccess: () => void
}

export function AddTransactionForm({ unitId, type, onSuccess }: Props) {
  const { addTransaction } = useFinanceStore()
  const { toast } = useToast()

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      amount: 0,
      date: new Date().toISOString().split('T')[0],
      description: '',
    },
  })

  function onSubmit(values: FormValues) {
    addTransaction({
      unitId,
      type,
      amount: values.amount,
      date: values.date,
      description: values.description,
    })

    toast({
      title: 'Sucesso',
      description: `${type === 'revenue' ? 'Entrada' : 'Saída'} registrada com sucesso!`,
      variant: 'default',
      className: type === 'revenue' ? 'border-emerald-500' : 'border-rose-500',
    })

    onSuccess()
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                {type === 'revenue' ? 'Cód. Máquina / Origem' : 'Descrição / Fornecedor'}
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
