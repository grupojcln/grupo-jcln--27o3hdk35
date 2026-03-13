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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import useFinanceStore from '@/stores/useFinanceStore'
import useLogStore from '@/stores/useLogStore'
import useAuthStore from '@/stores/useAuthStore'
import useSettingsStore from '@/stores/useSettingsStore'
import { formatCurrency } from '@/lib/format'

const ORIGIN_OPTS = [
  'PagBank',
  'Stone',
  'Ifood',
  'Sicredi',
  'Itaú',
  'GetNet',
  'Empréstimo',
  'Remanejo',
]

const getFormSchema = (type: 'revenue' | 'expense') => {
  const base = z.object({
    amount: z.coerce.number().min(0.01, 'Valor inválido'),
    date: z.string().min(1, 'Data obrigatória'),
    description: z.string().min(3, 'Descrição muito curta'),
    supplier: type === 'expense' ? z.string().min(2, 'Obrigatório') : z.string().optional(),
    origin: type === 'revenue' ? z.string().min(1, 'Obrigatório') : z.string().optional(),
    sourceUnitId: z.string().optional(),
  })
  if (type === 'revenue') {
    return base.refine((d) => !(d.origin === 'Remanejo' && !d.sourceUnitId), {
      message: 'Selecione a unidade',
      path: ['sourceUnitId'],
    })
  }
  return base
}

export function AddTransactionForm({
  unitId,
  type,
  onSuccess,
}: {
  unitId: string
  type: 'revenue' | 'expense'
  onSuccess: () => void
}) {
  const { addTransaction } = useFinanceStore()
  const { addLog } = useLogStore()
  const { user } = useAuthStore()
  const { units } = useSettingsStore()
  const { toast } = useToast()

  const formSchema = getFormSchema(type)
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      amount: 0,
      date: new Date().toISOString().split('T')[0],
      description: '',
      supplier: '',
      origin: '',
      sourceUnitId: '',
    },
  })
  const originValue = form.watch('origin')

  function onSubmit(v: z.infer<typeof formSchema>) {
    const currUnit = units.find((u) => u.id === unitId)?.name || 'Desconhecida'

    if (type === 'revenue' && v.origin === 'Remanejo' && v.sourceUnitId) {
      const srcUnit = units.find((u) => u.id === v.sourceUnitId)?.name || 'Desconhecida'
      addTransaction({
        unitId,
        type: 'revenue',
        amount: v.amount,
        date: v.date,
        description: v.description,
        origin: v.origin,
      })
      addTransaction({
        unitId: v.sourceUnitId,
        type: 'expense',
        amount: v.amount,
        date: v.date,
        description: `Remanejo para ${currUnit} - ${v.description}`,
        supplier: 'Remanejo Interno',
      })
      if (user) {
        addLog({
          userId: user.id,
          userName: user.name,
          action: 'create',
          description: `Recebimento de Remanejo: ${formatCurrency(v.amount)} na unidade ${currUnit} vindo de ${srcUnit}.`,
        })
        addLog({
          userId: user.id,
          userName: user.name,
          action: 'create',
          description: `Despesa Automática de Remanejo: ${formatCurrency(v.amount)} na unidade ${srcUnit} para ${currUnit}.`,
        })
      }
    } else {
      addTransaction({
        unitId,
        type,
        amount: v.amount,
        date: v.date,
        description: v.description,
        supplier: v.supplier,
        origin: v.origin,
      })
      if (user)
        addLog({
          userId: user.id,
          userName: user.name,
          action: 'create',
          description: `Transação Criada: ${v.description} no valor de ${formatCurrency(v.amount)}`,
        })
    }

    toast({
      title: 'Sucesso',
      description: 'Registrado com sucesso!',
      className: type === 'revenue' ? 'border-emerald-500' : 'border-rose-500',
    })
    onSuccess()
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
        {type === 'revenue' && (
          <FormField
            control={form.control}
            name="origin"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Origem</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione a origem" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {ORIGIN_OPTS.map((o) => (
                      <SelectItem key={o} value={o}>
                        {o}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        )}
        {type === 'revenue' && originValue === 'Remanejo' && (
          <FormField
            control={form.control}
            name="sourceUnitId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>De qual conta (unidade) o valor será retirado?</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione a unidade" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {units
                      .filter((u) => u.id !== unitId)
                      .map((u) => (
                        <SelectItem key={u.id} value={u.id}>
                          {u.name}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        )}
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
              <FormLabel>Descrição</FormLabel>
              <FormControl>
                <Input
                  placeholder={type === 'revenue' ? 'Ex: Vendas do dia' : 'Ex: Embalagens'}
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
                  <Input type="number" step="0.01" min="0" {...field} />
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
