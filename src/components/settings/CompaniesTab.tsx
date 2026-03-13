import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Edit2, Trash2, Plus, Building2, ArrowUp, ArrowDown } from 'lucide-react'
import useSettingsStore from '@/stores/useSettingsStore'
import { CompanyDialog } from './CompanyDialog'
import { Unit } from '@/types'
import { CloudImage } from '@/components/ui/cloud-image'
import { useToast } from '@/hooks/use-toast'

export function CompaniesTab() {
  const { units, deleteUnit, reorderUnits } = useSettingsStore()
  const { toast } = useToast()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingUnit, setEditingUnit] = useState<Unit | null>(null)
  const [isReordering, setIsReordering] = useState(false)

  const handleAdd = () => {
    setEditingUnit(null)
    setDialogOpen(true)
  }

  const handleEdit = (unit: Unit) => {
    setEditingUnit(unit)
    setDialogOpen(true)
  }

  const handleDelete = (id: string) => {
    if (confirm('Tem certeza que deseja excluir esta unidade? (Isso pode afetar os relatórios)')) {
      deleteUnit(id)
    }
  }

  const handleMoveUp = async (index: number) => {
    if (index > 0 && !isReordering) {
      setIsReordering(true)
      try {
        await reorderUnits(index, index - 1)
        toast({
          title: 'Ordem atualizada',
          description: 'A nova ordem das unidades foi salva com sucesso.',
          className: 'border-emerald-500',
        })
      } catch (error) {
        toast({
          title: 'Erro ao salvar',
          description: 'Não foi possível salvar a ordem das unidades.',
          variant: 'destructive',
        })
      } finally {
        setIsReordering(false)
      }
    }
  }

  const handleMoveDown = async (index: number) => {
    if (index < units.length - 1 && !isReordering) {
      setIsReordering(true)
      try {
        await reorderUnits(index, index + 1)
        toast({
          title: 'Ordem atualizada',
          description: 'A nova ordem das unidades foi salva com sucesso.',
          className: 'border-emerald-500',
        })
      } catch (error) {
        toast({
          title: 'Erro ao salvar',
          description: 'Não foi possível salvar a ordem das unidades.',
          variant: 'destructive',
        })
      } finally {
        setIsReordering(false)
      }
    }
  }

  return (
    <div className="space-y-4 animate-fade-in-up">
      <div className="flex justify-between items-center bg-white dark:bg-zinc-900 p-4 rounded-lg border border-slate-200 dark:border-zinc-800 shadow-sm">
        <div>
          <h3 className="text-lg font-bold text-black dark:text-white flex items-center gap-2">
            <Building2 className="w-5 h-5 text-orange-500" />
            Gestão de Unidades
          </h3>
          <p className="text-sm text-muted-foreground">
            Gerencie as empresas e defina a ordem de exibição.
          </p>
        </div>
        <Button
          onClick={handleAdd}
          className="bg-orange-500 hover:bg-orange-600 text-white font-medium shadow-sm"
        >
          <Plus className="w-4 h-4 mr-2" /> Adicionar Unidade
        </Button>
      </div>

      <div className="bg-white dark:bg-zinc-900 rounded-lg border border-slate-200 dark:border-zinc-800 overflow-hidden shadow-sm relative">
        {isReordering && (
          <div className="absolute inset-0 z-10 bg-white/50 dark:bg-zinc-900/50 flex items-center justify-center backdrop-blur-[1px]">
            <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}
        <Table>
          <TableHeader className="bg-slate-50 dark:bg-zinc-950">
            <TableRow>
              <TableHead className="font-semibold text-black dark:text-white w-16">Logo</TableHead>
              <TableHead className="font-semibold text-black dark:text-white">
                Nome da Unidade
              </TableHead>
              <TableHead className="font-semibold text-black dark:text-white">
                Sigla / Nome Curto
              </TableHead>
              <TableHead className="text-right font-semibold text-black dark:text-white">
                Ações
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {units.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="text-center py-12 text-slate-500 bg-slate-50/50 dark:bg-zinc-900/50"
                >
                  <div className="flex flex-col items-center justify-center">
                    <div className="w-12 h-12 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center mb-3">
                      <Building2 className="w-6 h-6 text-orange-500" />
                    </div>
                    <p className="font-medium text-slate-700 dark:text-slate-300">
                      Nenhuma unidade cadastrada
                    </p>
                    <p className="text-xs mt-1 text-slate-500">
                      Clique em "Adicionar Unidade" para adicionar a primeira.
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              units.map((unit, index) => (
                <TableRow
                  key={unit.id}
                  className="hover:bg-orange-50/50 dark:hover:bg-orange-950/20"
                >
                  <TableCell>
                    <div className="w-10 h-10 rounded-md bg-white border border-slate-200 flex items-center justify-center p-1 shadow-sm overflow-hidden">
                      <CloudImage
                        src={unit.logo_url}
                        version={unit.logo_versao}
                        fallbackText={unit.shortName}
                        className="w-full h-full object-contain"
                      />
                    </div>
                  </TableCell>
                  <TableCell className="font-medium text-slate-900 dark:text-slate-100">
                    <span translate="no">{unit.name}</span>
                  </TableCell>
                  <TableCell className="text-slate-600 dark:text-slate-400">
                    <span translate="no">{unit.shortName}</span>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleMoveUp(index)}
                        disabled={index === 0 || isReordering}
                        className="hover:text-orange-500 hover:bg-orange-50 dark:hover:bg-orange-900/30 h-8 w-8"
                        title="Mover para cima"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleMoveDown(index)}
                        disabled={index === units.length - 1 || isReordering}
                        className="hover:text-orange-500 hover:bg-orange-50 dark:hover:bg-orange-900/30 h-8 w-8"
                        title="Mover para baixo"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </Button>
                      <div className="w-px h-4 bg-slate-200 dark:bg-zinc-700 mx-1"></div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEdit(unit)}
                        disabled={isReordering}
                        className="hover:text-orange-500 hover:bg-orange-50 dark:hover:bg-orange-900/30 h-8 w-8"
                        title="Editar"
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(unit.id)}
                        disabled={isReordering}
                        className="hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/30 h-8 w-8"
                        title="Excluir"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
      <CompanyDialog open={dialogOpen} onOpenChange={setDialogOpen} unitToEdit={editingUnit} />
    </div>
  )
}
