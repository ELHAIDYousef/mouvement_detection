import type { NormalizedMovement } from '@/types/movement'

interface RealTimeAlertsProps {
  movements: NormalizedMovement[]
  onNewMovement?: (movement: NormalizedMovement) => void
}

export function RealTimeAlerts({ movements, onNewMovement }: RealTimeAlertsProps) {
  // Ce composant ne fait plus rien car la logique de notification
  // est maintenant gérée dans App.tsx dans fetchMovements()
  return null
}
