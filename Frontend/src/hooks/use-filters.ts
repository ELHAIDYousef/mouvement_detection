import { useState, useMemo } from 'react'

export interface FilterOptions {
  startDate: string
  endDate: string
  minDuration: number
  maxDuration: number
  minSurface: number
  maxSurface: number
}

export interface Movement {
  id: string
  timestamp: string
  duration: number
  surface: number
  imageUrl: string
}

const defaultFilters: FilterOptions = {
  startDate: '',
  endDate: '',
  minDuration: 0,
  maxDuration: 10,
  minSurface: 0,
  maxSurface: 5000
}

export function useFilters(movements: Movement[]) {
  const [filters, setFilters] = useState<FilterOptions>(defaultFilters)

  const filteredMovements = useMemo(() => {
    return movements.filter(movement => {
      // Filtrage par date
      if (filters.startDate) {
        const moveDate = new Date(movement.timestamp).toISOString().split('T')[0]
        if (moveDate < filters.startDate) return false
      }

      if (filters.endDate) {
        const moveDate = new Date(movement.timestamp).toISOString().split('T')[0]
        if (moveDate > filters.endDate) return false
      }

      // Filtrage par durée
      if (movement.duration < filters.minDuration || movement.duration > filters.maxDuration) {
        return false
      }

      // Filtrage par surface
      if (movement.surface < filters.minSurface || movement.surface > filters.maxSurface) {
        return false
      }

      return true
    })
  }, [movements, filters])

  const resetFilters = () => {
    setFilters(defaultFilters)
  }

  const updateFilter = (key: keyof FilterOptions, value: string | number) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }))
  }

  return {
    filters,
    filteredMovements,
    resetFilters,
    updateFilter,
    hasActiveFilters: JSON.stringify(filters) !== JSON.stringify(defaultFilters)
  }
}
