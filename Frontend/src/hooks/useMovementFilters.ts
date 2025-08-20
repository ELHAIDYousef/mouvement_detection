import { useState, useMemo } from 'react'
import { format, isWithinInterval, parseISO } from 'date-fns'

export interface Movement {
  id: string
  timestamp: string
  duration: number
  surface: number
  imageUrl: string
}

export interface FilterState {
  startDate: string
  endDate: string
  minDuration: number
  maxDuration: number
  minSurface: number
  maxSurface: number
  searchQuery: string
}

export const useMovementFilters = (movements: Movement[]) => {
  const [filters, setFilters] = useState<FilterState>({
    startDate: '',
    endDate: '',
    minDuration: 0,
    maxDuration: 10,
    minSurface: 0,
    maxSurface: 5000,
    searchQuery: ''
  })

  const filteredMovements = useMemo(() => {
    return movements.filter(movement => {
      // Filtre par date
      if (filters.startDate || filters.endDate) {
        const movementDate = parseISO(movement.timestamp.replace(' ', 'T'))

        if (filters.startDate && filters.endDate) {
          const start = parseISO(filters.startDate)
          const end = parseISO(filters.endDate)

          if (!isWithinInterval(movementDate, { start, end })) {
            return false
          }
        } else if (filters.startDate) {
          const start = parseISO(filters.startDate)
          if (movementDate < start) return false
        } else if (filters.endDate) {
          const end = parseISO(filters.endDate)
          if (movementDate > end) return false
        }
      }

      // Filtre par durée
      if (movement.duration < filters.minDuration || movement.duration > filters.maxDuration) {
        return false
      }

      // Filtre par surface
      if (movement.surface < filters.minSurface || movement.surface > filters.maxSurface) {
        return false
      }

      // Filtre par recherche textuelle
      if (filters.searchQuery) {
        const query = filters.searchQuery.toLowerCase()
        const searchableText = [
          movement.id,
          movement.timestamp,
          movement.duration.toString(),
          movement.surface.toString()
        ].join(' ').toLowerCase()

        if (!searchableText.includes(query)) {
          return false
        }
      }

      return true
    })
  }, [movements, filters])

  const updateFilter = <K extends keyof FilterState>(key: K, value: FilterState[K]) => {
    setFilters(prev => ({ ...prev, [key]: value }))
  }

  const resetFilters = () => {
    setFilters({
      startDate: '',
      endDate: '',
      minDuration: 0,
      maxDuration: 10,
      minSurface: 0,
      maxSurface: 5000,
      searchQuery: ''
    })
  }

  const hasActiveFilters = useMemo(() => {
    return filters.startDate !== '' ||
           filters.endDate !== '' ||
           filters.minDuration !== 0 ||
           filters.maxDuration !== 10 ||
           filters.minSurface !== 0 ||
           filters.maxSurface !== 5000 ||
           filters.searchQuery !== ''
  }, [filters])

  return {
    filters,
    filteredMovements,
    updateFilter,
    resetFilters,
    hasActiveFilters
  }
}
