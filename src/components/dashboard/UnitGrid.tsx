import { useState, TouchEvent as ReactTouchEvent, DragEvent as ReactDragEvent } from 'react'
import { Link } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ArrowRight, TrendingUp, TrendingDown, Building2, Plus, GripVertical } from 'lucide-react'
import useFinanceStore from '@/stores/useFinanceStore'
import useSettingsStore from '@/stores/useSettingsStore'
import { formatCurrency, cnStatus } from '@/lib/format'
import { cn } from '@/lib/utils'

export function UnitGrid() {
  const { getUnitStats } = useFinanceStore()
  const { units, reorderUnits } = useSettingsStore()

  const [draggedIdx, setDraggedIdx] = useState<number | null>(null)
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null)
  const [draggableIdx, setDraggableIdx] = useState<number | null>(null)

  if (units.length === 0) {
    return (
      <Card className="mb-8 border-dashed border-2 bg-slate-50/50 dark:bg-slate-900/20 shadow-sm">
        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
          <div className="w-16 h-16 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center mb-4">
            <Building2 className="w-8 h-8 text-orange-500" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
            Bem-vindo ao Sistema
          </h3>
          <p className="text-slate-500 max-w-md mb-6">
            O ambiente está pronto para uso. Comece adicionando sua primeira empresa para gerenciar
            as finanças e visualizar o dashboard.
          </p>
          <Button
            asChild
            className="bg-orange-500 hover:bg-orange-600 text-white font-medium shadow-sm"
          >
            <Link to="/configuracoes">
              <Plus className="w-5 h-5 mr-2" />
              Configurar Primeira Empresa
            </Link>
          </Button>
        </CardContent>
      </Card>
    )
  }

  const handleDragStart = (e: ReactDragEvent, index: number) => {
    setDraggedIdx(index)
    e.dataTransfer.effectAllowed = 'move'
  }

  const handleDragOver = (e: ReactDragEvent, index: number) => {
    e.preventDefault()
    if (draggedIdx !== null && dragOverIdx !== index) {
      setDragOverIdx(index)
    }
  }

  const handleDrop = (e: ReactDragEvent, index: number) => {
    e.preventDefault()
    if (draggedIdx !== null && draggedIdx !== index) {
      reorderUnits(draggedIdx, index)
    }
    setDraggedIdx(null)
    setDragOverIdx(null)
    setDraggableIdx(null)
  }

  const handleTouchMove = (e: ReactTouchEvent) => {
    if (draggedIdx === null) return
    const touch = e.touches[0]
    const el = document.elementFromPoint(touch.clientX, touch.clientY)
    const targetIdx = el?.closest('[data-index]')?.getAttribute('data-index')
    if (targetIdx !== null && targetIdx !== undefined) {
      const idx = Number(targetIdx)
      if (dragOverIdx !== idx) {
        setDragOverIdx(idx)
      }
    }
  }

  const handleTouchEnd = () => {
    if (draggedIdx !== null && dragOverIdx !== null && draggedIdx !== dragOverIdx) {
      reorderUnits(draggedIdx, dragOverIdx)
    }
    setDraggedIdx(null)
    setDragOverIdx(null)
    setDraggableIdx(null)
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-8 relative">
      {units.map((unit, index) => {
        const stats = getUnitStats(unit.id)
        const isDragging = draggedIdx === index
        const isDragOver = dragOverIdx === index && draggedIdx !== index

        return (
          <Card
            key={unit.id}
            data-index={index}
            draggable={draggableIdx === index}
            onDragStart={(e) => handleDragStart(e, index)}
            onDragOver={(e) => handleDragOver(e, index)}
            onDrop={(e) => handleDrop(e, index)}
            onDragEnd={() => {
              setDraggedIdx(null)
              setDragOverIdx(null)
              setDraggableIdx(null)
            }}
            className={cn(
              'transition-all duration-200 group relative bg-card',
              isDragging && 'opacity-40 scale-95 z-10 shadow-lg',
              isDragOver && 'border-primary border-dashed border-2 scale-105 z-0',
              !isDragging && !isDragOver && 'hover:shadow-md',
            )}
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <div
                  className="cursor-grab active:cursor-grabbing p-1.5 -ml-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 touch-none flex items-center gap-1.5 transition-colors"
                  onMouseEnter={() => setDraggableIdx(index)}
                  onMouseLeave={() => setDraggableIdx(null)}
                  onTouchStart={() => {
                    setDraggedIdx(index)
                    setDraggableIdx(index)
                  }}
                  onTouchMove={handleTouchMove}
                  onTouchEnd={handleTouchEnd}
                  title="Arraste para reordenar"
                >
                  <GripVertical className="w-4 h-4 text-slate-400 group-hover:text-slate-600" />
                  <img
                    src={unit.logo}
                    alt={unit.name}
                    className="w-6 h-6 object-contain pointer-events-none"
                  />
                </div>
                <span>{unit.name}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="pb-2">
              <div className="mt-2 space-y-2">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-500">Hoje (Entradas)</span>
                  <span className="font-medium text-emerald-600 flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" />
                    {formatCurrency(stats.revenueToday)}
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-500">Hoje (Saídas)</span>
                  <span className="font-medium text-rose-600 flex items-center gap-1">
                    <TrendingDown className="w-3 h-3" />
                    {formatCurrency(stats.expensesToday)}
                  </span>
                </div>
                <div className="pt-3 border-t mt-3 flex justify-between items-center">
                  <span className="font-medium text-sm">Saldo da Unidade</span>
                  <span className={cn('font-bold text-lg', cnStatus(stats.balance, 'balance'))}>
                    {formatCurrency(stats.balance)}
                  </span>
                </div>
              </div>
            </CardContent>
            <CardFooter className="pt-2">
              <Button
                variant="ghost"
                className="w-full text-xs text-slate-500 hover:text-slate-900 group-hover:bg-slate-100 dark:hover:text-white dark:group-hover:bg-slate-800"
                asChild
              >
                <Link to={`/unidade/${unit.id}`}>
                  Ver Detalhes <ArrowRight className="w-3 h-3 ml-2" />
                </Link>
              </Button>
            </CardFooter>
          </Card>
        )
      })}
    </div>
  )
}
