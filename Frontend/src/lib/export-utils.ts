interface Movement {
  id: string
  timestamp: string
  duration: number
  surface: number
  imageUrl: string
}

export const exportToCSV = (movements: Movement[], filename = 'mouvements_detectes') => {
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
    link.setAttribute('download', `${filename}_${new Date().toISOString().split('T')[0]}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }
}

export const exportToPDF = async (movements: Movement[], filename = 'mouvements_detectes') => {
  // Création d'un PDF simple en HTML
  const printWindow = window.open('', '_blank')
  if (!printWindow) return

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Rapport Mouvements Détectés</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          margin: 20px;
          color: #333;
        }
        h1 {
          color: #2563eb;
          border-bottom: 2px solid #2563eb;
          padding-bottom: 10px;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 20px;
        }
        th, td {
          border: 1px solid #ddd;
          padding: 12px;
          text-align: left;
        }
        th {
          background-color: #f8f9fa;
          font-weight: bold;
        }
        tr:nth-child(even) {
          background-color: #f8f9fa;
        }
        .summary {
          background-color: #e3f2fd;
          padding: 15px;
          border-radius: 5px;
          margin: 20px 0;
        }
        @media print {
          body { margin: 0; }
        }
      </style>
    </head>
    <body>
      <h1>Rapport de Détection de Mouvements</h1>
      <p><strong>Date de génération :</strong> ${new Date().toLocaleString('fr-FR')}</p>

      <div class="summary">
        <h3>Résumé</h3>
        <p><strong>Nombre total de mouvements :</strong> ${movements.length}</p>
        <p><strong>Durée moyenne :</strong> ${(movements.reduce((acc, m) => acc + m.duration, 0) / movements.length).toFixed(1)}s</p>
        <p><strong>Surface moyenne :</strong> ${Math.round(movements.reduce((acc, m) => acc + m.surface, 0) / movements.length)} px²</p>
      </div>

      <table>
        <thead>
          <tr>
            <th>ID Mouvement</th>
            <th>Horodatage</th>
            <th>Durée (secondes)</th>
            <th>Surface (pixels²)</th>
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
    </body>
    </html>
  `

  printWindow.document.write(htmlContent)
  printWindow.document.close()

  // Attendre que le contenu soit chargé puis imprimer
  setTimeout(() => {
    printWindow.print()
  }, 100)
}
