import { useState } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import useLogStore from '@/stores/useLogStore'
import { LogAction } from '@/types'

const ACTION_LABELS: Record<LogAction, string> = {
  create: 'Criado',
  update: 'Editado',
  delete: 'Excluído',
}

const ACTION_COLORS: Record<LogAction, string> = {
  create: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400',
  update: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
  delete: 'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-400',
}

export function SystemLogsView() {
  const { logs } = useLogStore()
  const [filter, setFilter] = useState<LogAction | 'all'>('all')

  const filteredLogs = logs
    .filter((log) => filter === 'all' || log.action === filter)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  const formatDateTime = (dateString: string) => {
    const d = new Date(dateString)
    return (
      d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' }) +
      ' ' +
      d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    )
  }

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 bg-white dark:bg-slate-900 p-4 rounded-lg border shadow-sm">
        <Select value={filter} onValueChange={(v: any) => setFilter(v)}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Filtrar por ação" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas as Ações</SelectItem>
            <SelectItem value="create">Criados</SelectItem>
            <SelectItem value="update">Editados</SelectItem>
            <SelectItem value="delete">Excluídos</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-md border bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
        <Table>
          <TableHeader className="bg-slate-50 dark:bg-slate-800/50">
            <TableRow>
              <TableHead>Data e Hora</TableHead>
              <TableHead>Usuário</TableHead>
              <TableHead>Ação</TableHead>
              <TableHead>Descrição</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredLogs.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="text-center py-12 text-slate-500 bg-slate-50/50 dark:bg-slate-900/30"
                >
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Nenhum log de atividade encontrado.
                  </p>
                </TableCell>
              </TableRow>
            ) : (
              filteredLogs.map((log) => (
                <TableRow key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <TableCell className="text-slate-600 dark:text-slate-400 whitespace-nowrap">
                    {formatDateTime(log.createdAt)}
                  </TableCell>
                  <TableCell className="font-medium text-slate-800 dark:text-slate-200">
                    {log.userName}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={`border-transparent ${ACTION_COLORS[log.action]}`}
                    >
                      {ACTION_LABELS[log.action]}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-slate-600 dark:text-slate-300">
                    {log.description}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
