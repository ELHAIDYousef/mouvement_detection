import { useState } from 'react'
import { CalendarIcon, Filter, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Calendar } from '@/components/ui/calendar'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'

export interface FilterState {
  dateFrom?: Date
  dateTo?: Date
  minDuration?: number
  maxDuration?: number
  minSurface?: number
  maxSurface?: number
}

interface MovementFiltersProps {
  filters: FilterState
  onFiltersChange: (filters: FilterState) => void
}

export function MovementFilters({ filters, onFiltersChange }: MovementFiltersProps) {
  const [isOpen, setIsOpen] = useState(false)

  const handleFilterChange = (key: keyof FilterState, value: Date | number | undefined) => {
    onFiltersChange({
      ...filters,
      [key]: value,
    })
  }

  const clearFilters = () => {
    onFiltersChange({})
  }

  const hasActiveFilters = Object.values(filters).some(value => value !== undefined)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => setIsOpen(!isOpen)}
            className="gap-2"
          >
            <Filter className="h-4 w-4" />
            Filtres
            {hasActiveFilters && (
              <span className="h-2 w-2 bg-blue-500 rounded-full" />
            )}
          </Button>
          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              className="gap-2"
            >
              <X className="h-4 w-4" />
              Effacer
            </Button>
          )}
        </div>
      </div>

      {isOpen && (
        <div className="border rounded-lg p-4 bg-background space-y-4">
          <h3 className="font-medium">Filtrer les mouvements</h3>

          {/* Filtres de date */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Date de début</label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left font-normal"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {filters.dateFrom ? (
                      format(filters.dateFrom, 'PPP', { locale: fr })
                    ) : (
                      <span>Sélectionner une date</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={filters.dateFrom}
                    onSelect={(date) => handleFilterChange('dateFrom', date)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Date de fin</label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left font-normal"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {filters.dateTo ? (
                      format(filters.dateTo, 'PPP', { locale: fr })
                    ) : (
                      <span>Sélectionner une date</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={filters.dateTo}
                    onSelect={(date) => handleFilterChange('dateTo', date)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          {/* Filtres de durée */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Durée min (secondes)</label>
              <Input
                type="number"
                placeholder="0"
                value={filters.minDuration || ''}
                onChange={(e) => handleFilterChange('minDuration', e.target.value ? Number.parseFloat(e.target.value) : undefined)}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Durée max (secondes)</label>
              <Input
                type="number"
                placeholder="10"
                value={filters.maxDuration || ''}
                onChange={(e) => handleFilterChange('maxDuration', e.target.value ? Number.parseFloat(e.target.value) : undefined)}
              />
            </div>
          </div>

          {/* Filtres de surface */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Surface min (px²)</label>
              <Input
                type="number"
                placeholder="0"
                value={filters.minSurface || ''}
                onChange={(e) => handleFilterChange('minSurface', e.target.value ? Number.parseInt(e.target.value) : undefined)}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Surface max (px²)</label>
              <Input
                type="number"
                placeholder="5000"
                value={filters.maxSurface || ''}
                onChange={(e) => handleFilterChange('maxSurface', e.target.value ? Number.parseInt(e.target.value) : undefined)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
