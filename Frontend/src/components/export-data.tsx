import { Download, FileText, FileSpreadsheet } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import type { NormalizedMovement } from '@/types/movement'
import Papa from 'papaparse'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'

interface ExportDataProps {
  movements: NormalizedMovement[]
  tableRef?: React.RefObject<HTMLDivElement>
}

export function ExportData({ movements, tableRef }: ExportDataProps) {
  const exportToCSV = () => {
    const csvData = movements.map(movement => ({
      'ID': movement.id,
      'Horodatage': movement.timestamp,
      'Durée (s)': movement.duration,
      'Surface (px²)': movement.surface,
    }))

    const csv = Papa.unparse(csvData)
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')

    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob)
      link.setAttribute('href', url)
      link.setAttribute('download', `mouvements_${new Date().toISOString().split('T')[0]}.csv`)
      link.style.visibility = 'hidden'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
  }

  const exportToPDF = async () => {
    if (!tableRef?.current) return

    try {
      const canvas = await html2canvas(tableRef.current, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
      })

      const imgData = canvas.toDataURL('image/png')
      const pdf = new jsPDF('l', 'mm', 'a4')

      const imgWidth = 297
      const pageHeight = 210
      const imgHeight = (canvas.height * imgWidth) / canvas.width
      let heightLeft = imgHeight

      let position = 0

      // Ajouter l'en-tête
      pdf.setFontSize(16)
      pdf.text('Rapport de Détection de Mouvements', 20, 20)
      pdf.setFontSize(12)
      pdf.text(`Généré le ${new Date().toLocaleDateString('fr-FR')}`, 20, 30)
      pdf.text(`Nombre de mouvements: ${movements.length}`, 20, 40)

      position = 50

      pdf.addImage(imgData, 'PNG', 10, position, imgWidth - 20, imgHeight)
      heightLeft -= pageHeight

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight
        pdf.addPage()
        pdf.addImage(imgData, 'PNG', 10, position, imgWidth - 20, imgHeight)
        heightLeft -= pageHeight
      }

      pdf.save(`rapport_mouvements_${new Date().toISOString().split('T')[0]}.pdf`)
    } catch (error) {
      console.error('Erreur lors de l\'export PDF:', error)
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="gap-2">
          <Download className="h-4 w-4" />
          Exporter
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={exportToCSV} className="gap-2">
          <FileSpreadsheet className="h-4 w-4" />
          Exporter en CSV
        </DropdownMenuItem>
        <DropdownMenuItem onClick={exportToPDF} className="gap-2">
          <FileText className="h-4 w-4" />
          Exporter en PDF
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
