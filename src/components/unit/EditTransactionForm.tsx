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
import { Transaction } from '@/types'
import { formatCurrency } from '@/lib/format'
import { ContactAutocomplete } from './ContactAutocomplete'
import { useState } from 'react'
import { Loader2 } from 'lucide-react'

const ORIGIN_OPTS = [
  'PagBank',
  'Stone',
  'Ifood',
  'Sicredi',
  'Itaú',
  'GetNet',
  'Empréstimo',
  'Remanejo',
  'Dinheiro',
  'Boleto',
  'Pix',
  'Parcelamento',
]

const formSchema = z.object({
  amount: z.coerce.number().min(0.01, 'Valor inválido'),
  date: z.string().min(1, 'Obrigatório'),
  description: z.string().min(3, 'Curto demais'),
  supplier: z.string().optional(),
  origin: z.string().optional(),
})

export function EditTransactionForm({
  transaction,
  onSuccess,
}: {
  transaction: Transaction
  onSuccess: () => void
}) {
  const { updateTransaction } = useFinanceStore()
  const { addLog } = useLogStore()
  const { user } = useAuthStore()
  const { addContact, contacts } = useSettingsStore()
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const isRevenue = transaction.type === 'revenue'

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      amount: transaction.amount,
      date: transaction.date,
      description: transaction.description,
      supplier: transaction.supplier || '',
      origin: transaction.origin || '',
    },
  })

  async function onSubmit(v: z.infer<typeof formSchema>) {
    setIsSubmitting(true)
    try {
      if (
        !isRevenue &&
        v.supplier &&
        !contacts.some((c) => c.name.toLowerCase() === v.supplier!.toLowerCase())
      ) {
        await addContact({ name: v.supplier })
      }

      await updateTransaction(transaction.id, {
        amount: v.amount,
        date: v.date,
        description: v.description,
        supplier: v.supplier,
        origin: v.origin,
      })
      if (user)
        await addLog({
          userId: user.id,
          userName: user.name,
          action: 'update',
          description: `Editou: ${v.description} no valor de ${formatCurrency(v.amount)}`,
        })

      toast({
        title: 'Sucesso',
        description: 'Registro atualizado e sincronizado!',
        className: isRevenue ? 'border-emerald-500' : 'border-rose-500',
      })
      onSuccess()
    } catch (e: any) {
      toast({
        title: 'Erro de Conexão',
        description: e.message || 'Falha ao atualizar registro no banco de dados. Tente novamente.',
        variant: 'destructive',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
        <FormField
          control={form.control}
          name="origin"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{isRevenue ? 'Origem' : 'Forma de Pagamento'}</FormLabel>
              <Select
                onValueChange={field.onChange}
                defaultValue={field.value}
                disabled={isSubmitting}
              >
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
        {!isRevenue && (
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
                    className={isSubmitting ? 'opacity-50 pointer-events-none' : ''}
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
                  placeholder={isRevenue ? 'Ex: Vendas' : 'Ex: Embalagens'}
                  disabled={isSubmitting}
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
                  <Input type="number" step="0.01" min="0" disabled={isSubmitting} {...field} />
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
                  <Input type="date" disabled={isSubmitting} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <div className="pt-4 flex justify-end">
          <Button
            type="submit"
            disabled={isSubmitting}
            className={
              isRevenue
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
              'Salvar Alterações'
            )}
          </Button>
        </div>
      </form>
    </Form>
  )
}
