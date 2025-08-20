export interface Movement {
  ID: string
  Horodatage: string
  'Durée (sec)': string
  'Surface détectée (px²)': string
  Capture: string
}

// Type avec des propriétés normalisées pour l'usage interne
export interface NormalizedMovement {
  id: string
  timestamp: string
  duration: number
  surface: number
  imageUrl: string
}
