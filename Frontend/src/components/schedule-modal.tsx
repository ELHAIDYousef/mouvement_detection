import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Clock, Save, X } from 'lucide-react'
import type { ScheduleConfig } from '@/types/security'

interface ScheduleModalProps {
  isOpen: boolean
  onClose: () => void
  currentSchedule: ScheduleConfig
  onSave: (schedule: ScheduleConfig) => Promise<void>
}

export function ScheduleModal({ isOpen, onClose, currentSchedule, onSave }: ScheduleModalProps) {
  const [schedule, setSchedule] = useState<ScheduleConfig>(currentSchedule)
  const [isLoading, setIsLoading] = useState(false)

  // Réinitialiser le formulaire quand la modal s'ouvre
  const handleOpen = (open: boolean) => {
    if (open) {
      setSchedule(currentSchedule)
    }
    if (!open) {
      onClose()
    }
  }

  const handleSave = async () => {
    setIsLoading(true)
    try {
      await onSave(schedule)
    } finally {
      setIsLoading(false)
    }
  }

  const formatTimeDisplay = (time: string) => {
    if (!time) return '00:00'
    return time
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpen}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Configuration du Planning
            </DialogTitle>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="h-6 w-6"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* Activation du planning */}
          <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
            <div>
              <label className="text-sm font-medium">Planning automatique</label>
              <p className="text-xs text-muted-foreground mt-1">
                Active/désactive automatiquement la sécurité
              </p>
            </div>
            <Switch
              checked={schedule.enabled}
              onCheckedChange={(enabled) => setSchedule({ ...schedule, enabled })}
            />
          </div>

          {/* Configuration des heures */}
          {schedule.enabled && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Heure de début</label>
                  <Input
                    type="time"
                    value={schedule.start_time}
                    onChange={(e) => setSchedule({ ...schedule, start_time: e.target.value })}
                    disabled={isLoading}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Heure de fin</label>
                  <Input
                    type="time"
                    value={schedule.end_time}
                    onChange={(e) => setSchedule({ ...schedule, end_time: e.target.value })}
                    disabled={isLoading}
                  />
                </div>
              </div>

              {/* Aperçu du planning */}
              <div className="p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-800">
                <div className="flex items-center gap-2 text-blue-700 dark:text-blue-300">
                  <Clock className="h-4 w-4" />
                  <span className="text-sm font-medium">Aperçu :</span>
                </div>
                <p className="text-sm text-blue-600 dark:text-blue-400 mt-1">
                  La sécurité sera active de <strong>{formatTimeDisplay(schedule.start_time)}</strong> à <strong>{formatTimeDisplay(schedule.end_time)}</strong>
                </p>
                {schedule.start_time > schedule.end_time && (
                  <p className="text-xs text-blue-500 dark:text-blue-400 mt-1">
                    * Le planning traverse minuit (ex: 22h00 → 06h00 le lendemain)
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Informations d'aide */}
          <div className="p-3 bg-muted/30 rounded-lg">
            <h4 className="text-sm font-medium mb-2">Comment ça fonctionne :</h4>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>• Le planning automatique active/désactive la sécurité selon les heures définies</li>
              <li>• Vous pouvez toujours activer/désactiver manuellement la sécurité</li>
              <li>• Le planning fonctionne 7j/7 selon les heures configurées</li>
            </ul>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button
              variant="outline"
              onClick={onClose}
              disabled={isLoading}
            >
              Annuler
            </Button>
            <Button
              onClick={handleSave}
              disabled={isLoading}
              className="bg-blue-600 hover:bg-blue-700 gap-2"
            >
              <Save className="h-4 w-4" />
              {isLoading ? 'Sauvegarde...' : 'Sauvegarder'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
