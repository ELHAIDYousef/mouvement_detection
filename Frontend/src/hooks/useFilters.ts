import { useState, useMemo } from 'react'

export interface FilterState {
  dateStart: string
  dateEnd: string
  durationMin: number | null
  durationMax: number | null
  surfaceMin: number | null
  surfaceMax: number | null
}

export interface Movement {
  id: string
  timestamp: string
  duration: number
  surface: number
  imageUrl: string
}

export const useFilters = (movements: Movement[]) => {
  const [filters, setFilters] = useState<FilterState>({
    dateStart: '',
    dateEnd: '',
    durationMin: null,
    durationMax: null,
    surfaceMin: null,
    surfaceMax: null,
  })

  const filteredMovements = useMemo(() => {
    return movements.filter((movement) => {
      const movementDate = new Date(movement.timestamp)

      // Filtrage par date
      if (filters.dateStart) {
        const startDate = new Date(filters.dateStart)
        if (movementDate < startDate) return false
      }

      if (filters.dateEnd) {
        const endDate = new Date(filters.dateEnd)
        endDate.setHours(23, 59, 59, 999) // Fin de journée
        if (movementDate > endDate) return false
      }

      // Filtrage par durée
      if (filters.durationMin !== null && movement.duration < filters.durationMin) {
        return false
      }

      if (filters.durationMax !== null && movement.duration > filters.durationMax) {
        return false
      }

      // Filtrage par surface
      if (filters.surfaceMin !== null && movement.surface < filters.surfaceMin) {
        return false
      }

      if (filters.surfaceMax !== null && movement.surface > filters.surfaceMax) {
        return false
      }

      return true
    })
  }, [movements, filters])

  const updateFilter = (key: keyof FilterState, value: string | number | null) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }))
  }

  const resetFilters = () => {
    setFilters({
      dateStart: '',
      dateEnd: '',
      durationMin: null,
      durationMax: null,
      surfaceMin: null,
      surfaceMax: null,
    })
  }

  const hasActiveFilters = Object.values(filters).some(value =>
    value !== '' && value !== null
  )

  return {
    filters,
    filteredMovements,
    updateFilter,
    resetFilters,
    hasActiveFilters
  }
}
