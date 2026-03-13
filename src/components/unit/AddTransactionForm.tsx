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
import { ContactAutocomplete } from './ContactAutocomplete'
import { useState } from 'react'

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

const DISTRIBUTION_WEIGHTS = [
  { name: 'Açaí com Chocolate', weight: 1.5 },
  { name: 'Bróiler', weight: 1.5 },
  { name: 'Rits', weight: 0.8 },
  { name: 'Tocantto', weight: 0.6 },
  { name: 'Boteco', weight: 0.6 },
]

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
      { message: 'Mínimo de 2 parcelas', path: ['installments'] },
    )
}

const normalizeName = (str: string) =>
  str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

const findTargetUnit = (units: { id: string; name: string }[], weightName: string) => {
  const normalizedW = normalizeName(weightName)
  return units.find((u) => {
    const normalizedU = normalizeName(u.name)
    if (normalizedW === 'broiler' && normalizedU.includes('boteco')) return false
    return normalizedU.includes(normalizedW)
  })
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
  const { units, addContact, contacts } = useSettingsStore()
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)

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

  async function onSubmit(v: z.infer<typeof formSchema>) {
    setIsSubmitting(true)
    try {
      const currUnit = units.find((u) => u.id === unitId)?.name || 'Desconhecida'
      const isOffice = normalizeName(currUnit).includes('escritorio')

      const createRateio = async (mainId: string, amount: number, tData: any) => {
        if (!isOffice) return
        for (const w of DISTRIBUTION_WEIGHTS) {
          const destUnit = findTargetUnit(units, w.name)
          if (destUnit) {
            await addTransaction({
              ...tData,
              unitId: destUnit.id,
              amount: (amount / 5.0) * w.weight,
              parentId: mainId,
            })
          }
        }
      }

      if (
        type === 'expense' &&
        v.supplier &&
        !contacts.some((c) => c.name.toLowerCase() === v.supplier!.toLowerCase())
      ) {
        await addContact({ name: v.supplier })
      }

      if (type === 'revenue') {
        if (v.origin === 'Remanejo' && v.sourceUnitId) {
          const srcUnit = units.find((u) => u.id === v.sourceUnitId)?.name || 'Desconhecida'
          const mainId = await addTransaction({
            unitId,
            type: 'revenue',
            amount: v.amount,
            date: v.date,
            description: v.description,
            origin: v.origin,
          })
          await addTransaction({
            unitId: v.sourceUnitId,
            type: 'expense',
            amount: v.amount,
            date: v.date,
            description: `Remanejo para ${currUnit} - ${v.description}`,
            supplier: 'Remanejo Interno',
          })

          await createRateio(mainId, v.amount, {
            type: 'revenue',
            date: v.date,
            description: v.description,
            origin: v.origin,
          })

          if (user)
            await addLog({
              userId: user.id,
              userName: user.name,
              action: 'create',
              description: `Recebimento Remanejo: ${formatCurrency(v.amount)} em ${currUnit} de ${srcUnit}.`,
            })
        } else {
          const mainId = await addTransaction({
            unitId,
            type,
            amount: v.amount,
            date: v.date,
            description: v.description,
            origin: v.origin,
          })

          await createRateio(mainId, v.amount, {
            type: 'revenue',
            date: v.date,
            description: v.description,
            origin: v.origin,
          })

          if (user)
            await addLog({
              userId: user.id,
              userName: user.name,
              action: 'create',
              description: `Receita: ${v.description} (${formatCurrency(v.amount)})`,
            })
        }
      } else {
        if (v.paymentMethod === 'Remanejo' && v.destinationUnitId) {
          const destUnit = units.find((u) => u.id === v.destinationUnitId)?.name || 'Desconhecida'
          const mainId = await addTransaction({
            unitId,
            type: 'expense',
            amount: v.amount,
            date: v.date,
            description: v.description,
            supplier: `Remanejo para ${destUnit}`,
            origin: v.paymentMethod,
          })
          await addTransaction({
            unitId: v.destinationUnitId,
            type: 'revenue',
            amount: v.amount,
            date: v.date,
            description: `Remanejo de ${currUnit} - ${v.description}`,
            origin: 'Remanejo Interno',
          })

          await createRateio(mainId, v.amount, {
            type: 'expense',
            date: v.date,
            description: v.description,
            supplier: `Remanejo para ${destUnit}`,
            origin: v.paymentMethod,
          })

          if (user)
            await addLog({
              userId: user.id,
              userName: user.name,
              action: 'create',
              description: `Despesa Remanejo: ${formatCurrency(v.amount)} de ${currUnit} para ${destUnit}.`,
            })
        } else if (v.paymentMethod === 'Parcelamento' && v.installments && v.installments > 1) {
          const instVal = v.amount / v.installments
          const baseDate = parseISO(v.date)

          for (let i = 1; i <= v.installments; i++) {
            const dDate = addMonths(baseDate, i - 1)
            const dateStr = format(dDate, 'yyyy-MM-dd')
            const desc = `${v.description} - Parcela ${i}/${v.installments}`

            const mainId = await addTransaction({
              unitId,
              type: 'expense',
              amount: instVal,
              date: dateStr,
              description: desc,
              supplier: v.supplier,
              origin: v.paymentMethod,
            })

            await createRateio(mainId, instVal, {
              type: 'expense',
              date: dateStr,
              description: desc,
              supplier: v.supplier,
              origin: v.paymentMethod,
            })
          }
          if (user)
            await addLog({
              userId: user.id,
              userName: user.name,
              action: 'create',
              description: `Despesa Parcelada: ${v.description} total ${formatCurrency(v.amount)} em ${v.installments}x.`,
            })
        } else {
          const mainId = await addTransaction({
            unitId,
            type: 'expense',
            amount: v.amount,
            date: v.date,
            description: v.description,
            supplier: v.supplier,
            origin: v.paymentMethod,
          })

          await createRateio(mainId, v.amount, {
            type: 'expense',
            date: v.date,
            description: v.description,
            supplier: v.supplier,
            origin: v.paymentMethod,
          })

          if (isOffice) {
            if (user)
              await addLog({
                userId: user.id,
                userName: user.name,
                action: 'create',
                description: `Despesa Rateada: ${v.description} no valor de ${formatCurrency(v.amount)}.`,
              })
          } else {
            if (user)
              await addLog({
                userId: user.id,
                userName: user.name,
                action: 'create',
                description: `Despesa: ${v.description} no valor de ${formatCurrency(v.amount)}.`,
              })
          }
        }
      }
      toast({
        title: 'Sucesso',
        description: 'Registrado na nuvem com sucesso!',
        className: type === 'revenue' ? 'border-emerald-500' : 'border-rose-500',
      })
      onSuccess()
    } finally {
      setIsSubmitting(false)
    }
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
                <FormLabel>Pago a:</FormLabel>
                <FormControl>
                  <ContactAutocomplete
                    value={field.value || ''}
                    onChange={field.onChange}
                    placeholder="Ex: João ou Mercado"
                  />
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
            disabled={isSubmitting}
            className={
              type === 'revenue'
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                : 'bg-rose-600 hover:bg-rose-700 text-white'
            }
          >
            {isSubmitting ? 'Salvando...' : 'Salvar Registro'}
          </Button>
        </div>
      </form>
    </Form>
  )
}
