import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { addMonths, parseISO, format } from 'date-fns'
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
const EXPENSE_PAYMENTS = ['Pix', 'Dinheiro', 'Boleto', 'Remanejo', 'Parcelamento']

const getFormSchema = (type: 'revenue' | 'expense') => {
  const base = z.object({
    amount: z.coerce.number().min(0.01, 'Valor inválido'),
    date: z.string().min(1, 'Obrigatório'),
    description: z.string().min(3, 'Curto demais'),
    supplier: type === 'expense' ? z.string().min(2, 'Obrigatório') : z.string().optional(),
    origin: type === 'revenue' ? z.string().min(1, 'Obrigatório') : z.string().optional(),
    sourceUnitId: z.string().optional(),
    paymentMethod: type === 'expense' ? z.string().min(1, 'Obrigatório') : z.string().optional(),
    destinationUnitId: z.string().optional(),
    installments: z.coerce.number().optional(),
  })
  if (type === 'revenue') {
    return base.refine((d) => !(d.origin === 'Remanejo' && !d.sourceUnitId), {
      message: 'Selecione',
      path: ['sourceUnitId'],
    })
  }
  return base
    .refine((d) => !(d.paymentMethod === 'Remanejo' && !d.destinationUnitId), {
      message: 'Selecione a unidade',
      path: ['destinationUnitId'],
    })
    .refine(
      (d) => !(d.paymentMethod === 'Parcelamento' && (!d.installments || d.installments < 2)),
      {
        message: 'Mínimo de 2 parcelas',
        path: ['installments'],
      },
    )
}

const normalizeName = (str: string) =>
  str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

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
      paymentMethod: '',
      destinationUnitId: '',
      installments: 2,
    },
  })

  const { origin: originVal, paymentMethod: pmVal } = form.watch()

  function onSubmit(v: z.infer<typeof formSchema>) {
    const currUnit = units.find((u) => u.id === unitId)?.name || 'Desconhecida'
    const isOffice = normalizeName(currUnit).includes('escritorio')

    if (type === 'revenue') {
      if (v.origin === 'Remanejo' && v.sourceUnitId) {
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
            description: `Recebimento de Remanejo: ${formatCurrency(v.amount)} em ${currUnit} de ${srcUnit}.`,
          })
          addLog({
            userId: user.id,
            userName: user.name,
            action: 'create',
            description: `Despesa Automática de Remanejo: ${formatCurrency(v.amount)} de ${srcUnit} para ${currUnit}.`,
          })
        }
      } else {
        addTransaction({
          unitId,
          type,
          amount: v.amount,
          date: v.date,
          description: v.description,
          origin: v.origin,
        })
        if (user)
          addLog({
            userId: user.id,
            userName: user.name,
            action: 'create',
            description: `Receita: ${v.description} (${formatCurrency(v.amount)})`,
          })
      }
    } else {
      if (v.paymentMethod === 'Remanejo' && v.destinationUnitId) {
        const destUnit = units.find((u) => u.id === v.destinationUnitId)?.name || 'Desconhecida'
        addTransaction({
          unitId,
          type: 'expense',
          amount: v.amount,
          date: v.date,
          description: v.description,
          supplier: `Remanejo para ${destUnit}`,
          origin: v.paymentMethod,
        })
        addTransaction({
          unitId: v.destinationUnitId,
          type: 'revenue',
          amount: v.amount,
          date: v.date,
          description: `Remanejo de ${currUnit} - ${v.description}`,
          origin: 'Remanejo Interno',
        })
        if (user) {
          addLog({
            userId: user.id,
            userName: user.name,
            action: 'create',
            description: `Despesa Remanejo: ${formatCurrency(v.amount)} de ${currUnit} para ${destUnit}.`,
          })
          addLog({
            userId: user.id,
            userName: user.name,
            action: 'create',
            description: `Recebimento Automático Remanejo: ${formatCurrency(v.amount)} em ${destUnit} de ${currUnit}.`,
          })
        }
      } else if (v.paymentMethod === 'Parcelamento' && v.installments && v.installments > 1) {
        const instVal = v.amount / v.installments
        const baseDate = parseISO(v.date)

        for (let i = 1; i <= v.installments; i++) {
          const dDate = addMonths(baseDate, i - 1)
          const dateStr = format(dDate, 'yyyy-MM-dd')
          const desc = `${v.description} - Parcela ${i}/${v.installments}`

          const mainId = addTransaction({
            unitId,
            type: 'expense',
            amount: instVal,
            date: dateStr,
            description: desc,
            supplier: v.supplier,
            origin: v.paymentMethod,
          })

          if (isOffice) {
            const weights = [
              { name: 'Açaí com Chocolate', weight: 1.5 },
              { name: 'Bróiler', weight: 1.5 },
              { name: 'Hits', weight: 0.8 },
              { name: 'Tocanto', weight: 0.6 },
              { name: 'Boteco', weight: 0.6 },
            ]
            weights.forEach((w) => {
              const destUnit = units.find((u) =>
                normalizeName(u.name).includes(normalizeName(w.name)),
              )
              if (destUnit) {
                addTransaction({
                  unitId: destUnit.id,
                  type: 'expense',
                  amount: (instVal / 5.0) * w.weight,
                  date: dateStr,
                  description: desc,
                  supplier: v.supplier,
                  origin: v.paymentMethod,
                  parentId: mainId,
                })
              }
            })
          }
        }
        if (user)
          addLog({
            userId: user.id,
            userName: user.name,
            action: 'create',
            description: `Despesa Parcelada ${isOffice ? '(com Rateio)' : ''}: ${v.description} total de ${formatCurrency(v.amount)} em ${v.installments}x de ${formatCurrency(instVal)}.`,
          })
      } else {
        const mainId = addTransaction({
          unitId,
          type: 'expense',
          amount: v.amount,
          date: v.date,
          description: v.description,
          supplier: v.supplier,
          origin: v.paymentMethod,
        })

        if (isOffice) {
          const weights = [
            { name: 'Açaí com Chocolate', weight: 1.5 },
            { name: 'Bróiler', weight: 1.5 },
            { name: 'Hits', weight: 0.8 },
            { name: 'Tocanto', weight: 0.6 },
            { name: 'Boteco', weight: 0.6 },
          ]
          weights.forEach((w) => {
            const destUnit = units.find((u) =>
              normalizeName(u.name).includes(normalizeName(w.name)),
            )
            if (destUnit) {
              addTransaction({
                unitId: destUnit.id,
                type: 'expense',
                amount: (v.amount / 5.0) * w.weight,
                date: v.date,
                description: v.description,
                supplier: v.supplier,
                origin: v.paymentMethod,
                parentId: mainId,
              })
            }
          })
          if (user) {
            addLog({
              userId: user.id,
              userName: user.name,
              action: 'create',
              description: `Despesa e Rateio Automático: ${v.description} no valor de ${formatCurrency(v.amount)} (${v.paymentMethod}).`,
            })
          }
        } else {
          if (user)
            addLog({
              userId: user.id,
              userName: user.name,
              action: 'create',
              description: `Despesa: ${v.description} no valor de ${formatCurrency(v.amount)} (${v.paymentMethod}).`,
            })
        }
      }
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
        {type === 'revenue' && originVal === 'Remanejo' && (
          <FormField
            control={form.control}
            name="sourceUnitId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>De qual conta o valor será retirado?</FormLabel>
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
            name="paymentMethod"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Forma de Pagamento</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione a forma" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {EXPENSE_PAYMENTS.map((o) => (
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
        {type === 'expense' && pmVal === 'Remanejo' && (
          <FormField
            control={form.control}
            name="destinationUnitId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Para qual conta o valor será enviado?</FormLabel>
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
                  placeholder={type === 'revenue' ? 'Ex: Vendas' : 'Ex: Embalagens'}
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
                <FormLabel>
                  {type === 'expense' && pmVal === 'Parcelamento' ? 'Valor Total' : 'Valor'} (R$)
                </FormLabel>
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
                <FormLabel>
                  {type === 'expense' && pmVal === 'Parcelamento' ? 'Data 1ª Parcela' : 'Data'}
                </FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        {type === 'expense' && pmVal === 'Parcelamento' && (
          <FormField
            control={form.control}
            name="installments"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Quantidade de Parcelas</FormLabel>
                <FormControl>
                  <Input type="number" min="2" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        )}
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
