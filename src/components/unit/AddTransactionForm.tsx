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
import { Info } from 'lucide-react'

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
      message: 'Selecione',
      path: ['destinationUnitId'],
    })
    .refine(
      (d) => !(d.paymentMethod === 'Parcelamento' && (!d.installments || d.installments < 2)),
      { message: 'Mínimo de 2', path: ['installments'] },
    )
}

const normalizeName = (str: string) =>
  str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

const getUnitWeight = (u: any) => {
  if (typeof u.weight === 'number' && u.weight > 0 && u.weight <= 2) return u.weight
  const normalized = normalizeName(u.name)
  if (normalized.includes('acai')) return 1.5
  if (normalized.includes('broiler') && !normalized.includes('boteco')) return 1.5
  if (normalized.includes('rits')) return 0.8
  if (normalized.includes('tocantto')) return 0.6
  if (normalized.includes('boteco')) return 0.6
  return 0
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
  const { addTransactions } = useFinanceStore()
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
  const currUnitName = units.find((u) => u.id === unitId)?.name || 'Desconhecida'
  const isOffice = normalizeName(currUnitName).includes('escritorio')

  async function onSubmit(v: z.infer<typeof formSchema>) {
    setIsSubmitting(true)
    try {
      const rateioUnits = units
        .map((u) => ({ ...u, calcWeight: getUnitWeight(u) }))
        .filter((u) => u.calcWeight > 0)
      const totalWeight = rateioUnits.reduce((acc, u) => acc + u.calcWeight, 0)
      const generateId = () => Math.random().toString(36).substr(2, 9)

      const buildRateioTxs = (mainId: string, amount: number, tData: any) => {
        if (!isOffice || totalWeight === 0) return []
        return rateioUnits.map((destUnit) => ({
          ...tData,
          unitId: destUnit.id,
          amount: (amount / totalWeight) * destUnit.calcWeight,
          parentId: mainId,
        }))
      }

      if (
        type === 'expense' &&
        v.supplier &&
        !contacts.some((c) => c.name.toLowerCase() === v.supplier!.toLowerCase())
      ) {
        await addContact({ name: v.supplier })
      }

      const txsToSave: any[] = []
      let logDesc = ''

      if (type === 'revenue') {
        if (v.origin === 'Remanejo' && v.sourceUnitId) {
          const srcUnit = units.find((u) => u.id === v.sourceUnitId)?.name || 'Desconhecida'
          const mainId = generateId()
          txsToSave.push({
            id: mainId,
            unitId,
            type: 'revenue',
            amount: v.amount,
            date: v.date,
            description: v.description,
            origin: v.origin,
          })
          txsToSave.push({
            unitId: v.sourceUnitId,
            type: 'expense',
            amount: v.amount,
            date: v.date,
            description: `Remanejo para ${currUnitName} - ${v.description}`,
            supplier: 'Remanejo Interno',
          })
          txsToSave.push(
            ...buildRateioTxs(mainId, v.amount, {
              type: 'revenue',
              date: v.date,
              description: v.description,
              origin: v.origin,
            }),
          )
          logDesc = `Recebimento Remanejo: ${formatCurrency(v.amount)} em ${currUnitName} de ${srcUnit}.`
        } else {
          const mainId = generateId()
          txsToSave.push({
            id: mainId,
            unitId,
            type,
            amount: v.amount,
            date: v.date,
            description: v.description,
            origin: v.origin,
          })
          txsToSave.push(
            ...buildRateioTxs(mainId, v.amount, {
              type: 'revenue',
              date: v.date,
              description: v.description,
              origin: v.origin,
            }),
          )
          logDesc = `Receita: ${v.description} (${formatCurrency(v.amount)})`
        }
      } else {
        if (v.paymentMethod === 'Remanejo' && v.destinationUnitId) {
          const destUnit = units.find((u) => u.id === v.destinationUnitId)?.name || 'Desconhecida'
          const mainId = generateId()
          txsToSave.push({
            id: mainId,
            unitId,
            type: 'expense',
            amount: v.amount,
            date: v.date,
            description: v.description,
            supplier: `Remanejo para ${destUnit}`,
            origin: v.paymentMethod,
          })
          txsToSave.push({
            unitId: v.destinationUnitId,
            type: 'revenue',
            amount: v.amount,
            date: v.date,
            description: `Remanejo de ${currUnitName} - ${v.description}`,
            origin: 'Remanejo Interno',
          })
          txsToSave.push(
            ...buildRateioTxs(mainId, v.amount, {
              type: 'expense',
              date: v.date,
              description: v.description,
              supplier: `Remanejo para ${destUnit}`,
              origin: v.paymentMethod,
            }),
          )
          logDesc = `Despesa Remanejo: ${formatCurrency(v.amount)} de ${currUnitName} para ${destUnit}.`
        } else if (v.paymentMethod === 'Parcelamento' && v.installments && v.installments > 1) {
          const instVal = v.amount / v.installments
          const baseDate = parseISO(v.date)
          for (let i = 1; i <= v.installments; i++) {
            const dateStr = format(addMonths(baseDate, i - 1), 'yyyy-MM-dd')
            const desc = `${v.description} - Parcela ${i}/${v.installments}`
            const mainId = generateId()
            txsToSave.push({
              id: mainId,
              unitId,
              type: 'expense',
              amount: instVal,
              date: dateStr,
              description: desc,
              supplier: v.supplier,
              origin: v.paymentMethod,
            })
            txsToSave.push(
              ...buildRateioTxs(mainId, instVal, {
                type: 'expense',
                date: dateStr,
                description: desc,
                supplier: v.supplier,
                origin: v.paymentMethod,
              }),
            )
          }
          logDesc = `Despesa Parcelada: ${v.description} total ${formatCurrency(v.amount)} em ${v.installments}x.`
        } else {
          const mainId = generateId()
          txsToSave.push({
            id: mainId,
            unitId,
            type: 'expense',
            amount: v.amount,
            date: v.date,
            description: v.description,
            supplier: v.supplier,
            origin: v.paymentMethod,
          })
          txsToSave.push(
            ...buildRateioTxs(mainId, v.amount, {
              type: 'expense',
              date: v.date,
              description: v.description,
              supplier: v.supplier,
              origin: v.paymentMethod,
            }),
          )
          logDesc = isOffice
            ? `Despesa Rateada: ${v.description} no valor de ${formatCurrency(v.amount)}.`
            : `Despesa: ${v.description} no valor de ${formatCurrency(v.amount)}.`
        }
      }

      await addTransactions(txsToSave)

      if (user && logDesc) {
        await addLog({
          userId: user.id,
          userName: user.name,
          action: 'create',
          description: logDesc,
        })
      }

      toast({
        title: 'Sucesso',
        description: 'Transação salva e distribuída.',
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
        {isOffice && type === 'expense' && (
          <div className="bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 p-3 rounded-md text-sm mb-4 flex items-start gap-2 border border-blue-100 dark:border-blue-800">
            <Info className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-medium">Distribuição Automática (Rateio)</p>
              <p className="mt-1 opacity-90 leading-relaxed">
                Esta despesa será rateada automaticamente entre os restaurantes: Açaí (30%), Broiler
                (30%), Rits (16%), Boteco (12%) e Tocantto (12%).
              </p>
            </div>
          </div>
        )}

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
                      <SelectValue placeholder="Selecione" />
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
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {units
                      .filter((u) => u.id !== unitId)
                      .map((u) => (
                        <SelectItem key={u.id} value={u.id}>
                          <span translate="no">{u.name}</span>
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
                      <SelectValue placeholder="Selecione" />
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
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {units
                      .filter((u) => u.id !== unitId)
                      .map((u) => (
                        <SelectItem key={u.id} value={u.id}>
                          <span translate="no">{u.name}</span>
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
                    placeholder="Ex: João"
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
                <FormLabel>Parcelas</FormLabel>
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
