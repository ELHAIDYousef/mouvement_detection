import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'

export interface Movement {
  id: string
  timestamp: string
  duration: number
  surface: number
  imageUrl: string
}

export const useExport = () => {
  const exportToCSV = (movements: Movement[], filename = 'mouvements-detectes.csv') => {
    const headers = ['ID', 'Horodatage', 'Durée (s)', 'Surface (px²)']
    const csvContent = [
      headers.join(','),
      ...movements.map(movement => [
        movement.id,
        movement.timestamp,
        movement.duration,
        movement.surface
      ].join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')

    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob)
      link.setAttribute('href', url)
      link.setAttribute('download', filename)
      link.style.visibility = 'hidden'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
  }

  const exportToPDF = async (movements: Movement[], filename = 'mouvements-detectes.pdf') => {
    const pdf = new jsPDF()

    // En-tête
    pdf.setFontSize(20)
    pdf.text('Rapport de Détection de Mouvements', 20, 30)

    pdf.setFontSize(12)
    pdf.text(`Généré le: ${new Date().toLocaleString('fr-FR')}`, 20, 45)
    pdf.text(`Nombre total de mouvements: ${movements.length}`, 20, 55)

    // Statistiques
    const totalSurface = movements.reduce((acc, m) => acc + m.surface, 0)
    const avgSurface = Math.round(totalSurface / movements.length)
    const totalDuration = movements.reduce((acc, m) => acc + m.duration, 0)
    const avgDuration = (totalDuration / movements.length).toFixed(1)

    pdf.text(`Surface moyenne: ${avgSurface} px²`, 20, 65)
    pdf.text(`Durée moyenne: ${avgDuration}s`, 20, 75)

    // Tableau des données
    let yPosition = 95

    // En-têtes du tableau
    pdf.setFontSize(10)
    pdf.text('ID', 20, yPosition)
    pdf.text('Horodatage', 60, yPosition)
    pdf.text('Durée', 120, yPosition)
    pdf.text('Surface', 150, yPosition)

    yPosition += 10

    // Données
    movements.forEach((movement, index) => {
      if (yPosition > 270) { // Nouvelle page si nécessaire
        pdf.addPage()
        yPosition = 30
      }

      pdf.text(movement.id, 20, yPosition)
      pdf.text(movement.timestamp, 60, yPosition)
      pdf.text(`${movement.duration}s`, 120, yPosition)
      pdf.text(`${movement.surface.toLocaleString()} px²`, 150, yPosition)

      yPosition += 8
    })

    pdf.save(filename)
  }

  const exportTableAsImage = async (tableElementId: string, filename = 'tableau-mouvements.png') => {
    const element = document.getElementById(tableElementId)
    if (!element) return

    const canvas = await html2canvas(element, {
      backgroundColor: '#ffffff',
      scale: 2
    })

    const link = document.createElement('a')
    link.download = filename
    link.href = canvas.toDataURL()
    link.click()
  }

  return {
    exportToCSV,
    exportToPDF,
    exportTableAsImage
  }
}
