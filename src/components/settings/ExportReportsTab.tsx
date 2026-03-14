import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { FileOutput, FileSpreadsheet, FileText, Loader2, Download } from 'lucide-react'
import useSettingsStore from '@/stores/useSettingsStore'
import useFinanceStore from '@/stores/useFinanceStore'
import { formatCurrency, formatDate } from '@/lib/format'
import { Label } from '@/components/ui/label'

export function ExportReportsTab() {
  const { units, appLogo } = useSettingsStore()
  const { transactions } = useFinanceStore()
  const [format, setFormat] = useState('pdf')
  const [unitId, setUnitId] = useState('all')
  const [isExporting, setIsExporting] = useState(false)

  const handleExport = async () => {
    setIsExporting(true)

    // Slight delay to allow UI to show loading state
    await new Promise((resolve) => setTimeout(resolve, 400))

    const filteredTxs =
      unitId === 'all' ? transactions : transactions.filter((t) => t.unitId === unitId)

    // Sort chronologically ascending
    const sortedTxs = [...filteredTxs].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
    )

    if (format === 'excel') {
      exportToExcel(sortedTxs)
    } else {
      exportToPDF(sortedTxs)
    }

    setIsExporting(false)
  }

  const exportToExcel = (txs: typeof transactions) => {
    const header = ['Data', 'Tipo', 'Descrição', 'Valor', 'Unidade']

    const rows = txs.map((tx) => {
      const unit = units.find((u) => u.id === tx.unitId)
      const typeLabel = tx.type === 'revenue' ? 'Receita' : 'Despesa'
      const val = tx.amount.toFixed(2).replace('.', ',')
      const desc = tx.description.replace(/"/g, '""') // Escape double quotes for CSV
      // Using semicolon separator for better pt-BR Excel compatibility
      return `"${formatDate(tx.date)}";"${typeLabel}";"${desc}";"${val}";"${unit?.name || 'Desconhecida'}"`
    })

    const csvContent = [header.join(';'), ...rows].join('\n')
    // Add UTF-8 BOM so Excel opens it correctly
    const bom = '\uFEFF'
    const blob = new Blob([bom + csvContent], { type: 'text/csv;charset=utf-8;' })

    const now = new Date()
    const dateStr = now.toISOString().replace(/[:.]/g, '-').slice(0, 19)

    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `JCLN_Relatorio_${dateStr}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const exportToPDF = (txs: typeof transactions) => {
    const now = new Date()
    const dateStr = now.toISOString().replace(/[:.]/g, '-').slice(0, 19)

    let totalRevenue = 0
    let totalExpense = 0

    const rowsHtml = txs
      .map((tx) => {
        const unit = units.find((u) => u.id === tx.unitId)
        const typeLabel = tx.type === 'revenue' ? 'Receita' : 'Despesa'
        const color = tx.type === 'revenue' ? 'color: #16a34a;' : 'color: #dc2626;'

        if (tx.type === 'revenue') totalRevenue += tx.amount
        else totalExpense += tx.amount

        return `
        <tr>
          <td style="padding: 10px 8px; border-bottom: 1px solid #e2e8f0; white-space: nowrap;">${formatDate(tx.date)}</td>
          <td style="padding: 10px 8px; border-bottom: 1px solid #e2e8f0; ${color} font-weight: 600;">${typeLabel}</td>
          <td style="padding: 10px 8px; border-bottom: 1px solid #e2e8f0;">${tx.description}</td>
          <td style="padding: 10px 8px; border-bottom: 1px solid #e2e8f0; text-align: right; ${color}">${formatCurrency(tx.amount)}</td>
          <td style="padding: 10px 8px; border-bottom: 1px solid #e2e8f0;">${unit?.name || 'Desconhecida'}</td>
        </tr>
      `
      })
      .join('')

    const balance = totalRevenue - totalExpense

    const html = `
      <!DOCTYPE html>
      <html lang="pt-BR">
        <head>
          <meta charset="UTF-8">
          <title>JCLN_Relatorio_${dateStr}</title>
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 40px; color: #0f172a; }
            table { width: 100%; border-collapse: collapse; margin-top: 24px; font-size: 13px; }
            th { text-align: left; padding: 12px 8px; background-color: #f8fafc; border-bottom: 2px solid #cbd5e1; color: #475569; }
            .header { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 3px solid #f97316; padding-bottom: 20px; margin-bottom: 20px; }
            .header-info { text-align: right; }
            .header-info h2 { margin: 0 0 8px 0; color: #0f172a; font-size: 24px; }
            .header-info p { margin: 0 0 4px 0; color: #64748b; font-size: 14px; }
            .summary { margin-top: 40px; display: flex; justify-content: flex-end; gap: 20px; font-size: 16px; font-weight: bold; }
            .summary-item { padding: 16px 24px; border-radius: 8px; background-color: #f8fafc; border: 1px solid #e2e8f0; }
            @media print {
              body { margin: 0; padding: 20px; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
              @page { size: portrait; margin: 1cm; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              ${appLogo ? `<img src="${appLogo}" alt="JCLN Logo" style="max-height: 80px;" />` : `<h1 style="color: #f97316; margin: 0; font-size: 32px;">Grupo JCLN</h1>`}
            </div>
            <div class="header-info">
              <h2>Relatório Financeiro</h2>
              <p><strong>Gerado em:</strong> ${formatDate(now)} às ${now.toLocaleTimeString('pt-BR')}</p>
              <p><strong>Unidade:</strong> ${unitId === 'all' ? 'Todas as Unidades' : units.find((u) => u.id === unitId)?.name}</p>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>Data</th>
                <th>Tipo</th>
                <th>Descrição</th>
                <th style="text-align: right;">Valor</th>
                <th>Unidade</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml.length > 0 ? rowsHtml : '<tr><td colspan="5" style="text-align: center; padding: 30px; color: #64748b;">Nenhuma transação encontrada para o filtro selecionado.</td></tr>'}
            </tbody>
          </table>

          <div class="summary">
            <div class="summary-item" style="color: #16a34a;">Receitas: ${formatCurrency(totalRevenue)}</div>
            <div class="summary-item" style="color: #dc2626;">Despesas: ${formatCurrency(totalExpense)}</div>
            <div class="summary-item" style="color: ${balance >= 0 ? '#16a34a' : '#dc2626'}; background-color: ${balance >= 0 ? '#f0fdf4' : '#fef2f2'}; border-color: ${balance >= 0 ? '#bbf7d0' : '#fecaca'};">
              Saldo Final: ${formatCurrency(balance)}
            </div>
          </div>

          <script>
            window.onload = () => {
              setTimeout(() => {
                window.print();
              }, 500);
            }
          </script>
        </body>
      </html>
    `

    const printWindow = window.open('', '_blank')
    if (printWindow) {
      printWindow.document.write(html)
      printWindow.document.close()
    } else {
      alert('Por favor, permita a abertura de janelas pop-up (pop-ups) para gerar o PDF.')
    }
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="bg-white dark:bg-zinc-900 p-6 rounded-lg border border-slate-200 dark:border-zinc-800 shadow-sm">
        <div className="mb-6">
          <h3 className="text-lg font-bold text-black dark:text-white flex items-center gap-2">
            <FileOutput className="w-5 h-5 text-orange-500" />
            Exportação de Dados
          </h3>
          <p className="text-sm text-muted-foreground mt-1">
            Gere relatórios detalhados de todas as transações para contabilidade e auditoria.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="space-y-3">
            <Label>Formato do Relatório</Label>
            <Select value={format} onValueChange={setFormat}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Selecione o formato" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pdf">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-rose-500" />
                    <span>Documento PDF (Impressão)</span>
                  </div>
                </SelectItem>
                <SelectItem value="excel">
                  <div className="flex items-center gap-2">
                    <FileSpreadsheet className="w-4 h-4 text-emerald-500" />
                    <span>Planilha Excel (.csv)</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-3">
            <Label>Filtrar por Unidade</Label>
            <Select value={unitId} onValueChange={setUnitId}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Selecione a unidade" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas as Unidades</SelectItem>
                {units.map((unit) => (
                  <SelectItem key={unit.id} value={unit.id}>
                    {unit.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <Button
          onClick={handleExport}
          disabled={isExporting || transactions.length === 0}
          className="bg-orange-500 hover:bg-orange-600 text-white w-full md:w-auto font-medium shadow-sm"
        >
          {isExporting ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Download className="w-4 h-4 mr-2" />
          )}
          {isExporting ? 'Processando...' : 'Baixar Relatório'}
        </Button>

        {transactions.length === 0 && (
          <p className="text-sm text-amber-600 dark:text-amber-500 mt-4">
            Não há transações registradas no sistema para exportar.
          </p>
        )}
      </div>
    </div>
  )
}
