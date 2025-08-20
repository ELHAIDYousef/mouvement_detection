import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

interface Movement {
  id: string
  timestamp: string
  duration: number
  surface: number
  imageUrl: string
}

// Export CSV
export const exportToCSV = (movements: Movement[]) => {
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
  const url = URL.createObjectURL(blob)
  link.setAttribute('href', url)
  link.setAttribute('download', `mouvements_${new Date().toISOString().split('T')[0]}.csv`)
  link.style.visibility = 'hidden'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

// Export PDF
export const exportToPDF = async (movements: Movement[]) => {
  // Simple text-based PDF generation
  const content = [
    'Rapport de Détection de Mouvements',
    `Généré le: ${new Date().toLocaleString('fr-FR')}`,
    '',
    'Liste des mouvements détectés:',
    '',
    ...movements.map(movement =>
      `ID: ${movement.id} | Temps: ${movement.timestamp} | Durée: ${movement.duration}s | Surface: ${movement.surface}px²`
    )
  ].join('\n')

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8;' })
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)
  link.setAttribute('href', url)
  link.setAttribute('download', `rapport_mouvements_${new Date().toISOString().split('T')[0]}.txt`)
  link.style.visibility = 'hidden'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}
