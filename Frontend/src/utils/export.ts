// Interface pour les données de mouvement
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
  link.setAttribute('download', `mouvements-detectes-${new Date().toISOString().split('T')[0]}.csv`)
  link.style.visibility = 'hidden'

  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

// Export PDF (simulation - en production, utiliser une bibliothèque comme jsPDF)
export const exportToPDF = (movements: Movement[]) => {
  // Création d'un contenu HTML pour l'impression
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
        <title>Rapport de Détection de Mouvements</title>
        <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            h1 { color: #1e40af; border-bottom: 2px solid #1e40af; padding-bottom: 10px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
            th { background-color: #f8fafc; font-weight: bold; }
            tr:nth-child(even) { background-color: #f9f9f9; }
            .summary { background-color: #eff6ff; padding: 15px; border-radius: 8px; margin-bottom: 20px; }
            .date { font-size: 12px; color: #666; text-align: right; margin-top: 20px; }
        </style>
    </head>
    <body>
        <h1>Rapport de Détection de Mouvements</h1>

        <div class="summary">
            <h3>Résumé</h3>
            <p><strong>Total des détections:</strong> ${movements.length}</p>
            <p><strong>Surface moyenne:</strong> ${Math.round(movements.reduce((acc, m) => acc + m.surface, 0) / movements.length)} px²</p>
            <p><strong>Durée moyenne:</strong> ${(movements.reduce((acc, m) => acc + m.duration, 0) / movements.length).toFixed(1)}s</p>
        </div>

        <table>
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Horodatage</th>
                    <th>Durée (s)</th>
                    <th>Surface (px²)</th>
                </tr>
            </thead>
            <tbody>
                ${movements.map(movement => `
                    <tr>
                        <td>${movement.id}</td>
                        <td>${movement.timestamp}</td>
                        <td>${movement.duration}</td>
                        <td>${movement.surface.toLocaleString()}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>

        <div class="date">
            Rapport généré le ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')}
        </div>
    </body>
    </html>
  `

  // Ouvrir dans une nouvelle fenêtre pour l'impression
  const printWindow = window.open('', '_blank')
  if (printWindow) {
    printWindow.document.write(htmlContent)
    printWindow.document.close()
    printWindow.print()
  }
}

// Filtrage des mouvements par date
export const filterMovementsByDate = (
  movements: Movement[],
  startDate?: string,
  endDate?: string
): Movement[] => {
  return movements.filter(movement => {
    const movementDate = new Date(movement.timestamp)

    if (startDate) {
      const start = new Date(startDate)
      if (movementDate < start) return false
    }

    if (endDate) {
      const end = new Date(endDate)
      end.setHours(23, 59, 59, 999) // Fin de journée
      if (movementDate > end) return false
    }

    return true
  })
}

// Filtrage par plage de valeurs
export const filterMovementsByRange = (
  movements: Movement[],
  minDuration?: number,
  maxDuration?: number,
  minSurface?: number,
  maxSurface?: number
): Movement[] => {
  return movements.filter(movement => {
    if (minDuration !== undefined && movement.duration < minDuration) return false
    if (maxDuration !== undefined && movement.duration > maxDuration) return false
    if (minSurface !== undefined && movement.surface < minSurface) return false
    if (maxSurface !== undefined && movement.surface > maxSurface) return false
    return true
  })
}
