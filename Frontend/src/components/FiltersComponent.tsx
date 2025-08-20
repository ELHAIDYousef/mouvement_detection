import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { CalendarIcon, Filter, X } from 'lucide-react'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'

export interface FilterState {
  dateFrom: Date | null
  dateTo: Date | null
  durationMin: string
  durationMax: string
  surfaceMin: string
  surfaceMax: string
  timeRange: string
}

interface FiltersComponentProps {
  filters: FilterState
  onFiltersChange: (filters: FilterState) => void
  onReset: () => void
}

export function FiltersComponent({ filters, onFiltersChange, onReset }: FiltersComponentProps) {
  const [showFilters, setShowFilters] = useState(false)

  const updateFilter = (key: keyof FilterState, value: any) => {
    onFiltersChange({ ...filters, [key]: value })
  }

  const hasActiveFilters = filters.dateFrom || filters.dateTo || filters.durationMin ||
                          filters.durationMax || filters.surfaceMin || filters.surfaceMax ||
                          filters.timeRange !== 'all'

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-4">
        <Button
          variant="outline"
          onClick={() => setShowFilters(!showFilters)}
          className="gap-2"
        >
          <Filter className="h-4 w-4" />
          Filtres {hasActiveFilters && <span className="text-blue-600">•</span>}
        </Button>

        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={onReset} className="gap-2">
            <X className="h-4 w-4" />
            Effacer les filtres
          </Button>
        )}
      </div>

      {showFilters && (
        <div className="bg-white dark:bg-slate-800 rounded-lg border p-4 space-y-4">
          {/* Filtres de date */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Date de début</label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left font-normal"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {filters.dateFrom ? format(filters.dateFrom, 'dd/MM/yyyy', { locale: fr }) : 'Sélectionner'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={filters.dateFrom || undefined}
                    onSelect={(date) => updateFilter('dateFrom', date || null)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Date de fin</label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left font-normal"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {filters.dateTo ? format(filters.dateTo, 'dd/MM/yyyy', { locale: fr }) : 'Sélectionner'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={filters.dateTo || undefined}
                    onSelect={(date) => updateFilter('dateTo', date || null)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Plage horaire</label>
              <Select value={filters.timeRange} onValueChange={(value) => updateFilter('timeRange', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Toute la journée" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Toute la journée</SelectItem>
                  <SelectItem value="morning">Matin (6h-12h)</SelectItem>
                  <SelectItem value="afternoon">Après-midi (12h-18h)</SelectItem>
                  <SelectItem value="evening">Soir (18h-24h)</SelectItem>
                  <SelectItem value="night">Nuit (0h-6h)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Filtres de durée et surface */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Durée (secondes)</label>
              <div className="flex gap-2">
                <Input
                  type="number"
                  placeholder="Min"
                  value={filters.durationMin}
                  onChange={(e) => updateFilter('durationMin', e.target.value)}
                />
                <Input
                  type="number"
                  placeholder="Max"
                  value={filters.durationMax}
                  onChange={(e) => updateFilter('durationMax', e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Surface (px²)</label>
              <div className="flex gap-2">
                <Input
                  type="number"
                  placeholder="Min"
                  value={filters.surfaceMin}
                  onChange={(e) => updateFilter('surfaceMin', e.target.value)}
                />
                <Input
                  type="number"
                  placeholder="Max"
                  value={filters.surfaceMax}
                  onChange={(e) => updateFilter('surfaceMax', e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
