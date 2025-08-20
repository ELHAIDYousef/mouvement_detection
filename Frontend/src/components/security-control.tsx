import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Shield, ShieldCheck, ShieldX, Settings, Clock } from 'lucide-react'
import type { SecurityStatus } from '@/types/security'
import { ScheduleModal } from '@/components/schedule-modal'
import { toast } from 'sonner'

interface SecurityControlProps {
  onStatusChange?: (status: SecurityStatus) => void
}

export function SecurityControl({ onStatusChange }: SecurityControlProps) {
  const [status, setStatus] = useState<SecurityStatus>({
    enabled: false,
    schedule_enabled: false,
    schedule_start: '22:00',
    schedule_end: '06:00'
  })
  const [isLoading, setIsLoading] = useState(false)
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false)

  // Charger le statut initial
  useEffect(() => {
    fetchStatus()
  }, [])

  const fetchStatus = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/security/status', {
        credentials: 'include',
      })
      if (response.ok) {
        const data = await response.json()
        setStatus(data)
        onStatusChange?.(data)
      }
    } catch (error) {
      console.error('Error fetching security status:', error)
    }
  }

  const toggleSecurity = async () => {
    setIsLoading(true)
    try {
      const endpoint = status.enabled ? '/api/security/disable' : '/api/security/enable'
      const response = await fetch(`http://localhost:5000${endpoint}`, {
        method: 'POST',
        credentials: 'include',
      })

      if (response.ok) {
        const newStatus = { ...status, enabled: !status.enabled }
        setStatus(newStatus)
        onStatusChange?.(newStatus)

        toast.success(
          status.enabled ? 'Sécurité désactivée' : 'Sécurité activée',
          {
            icon: status.enabled ? <ShieldX className="h-4 w-4" /> : <ShieldCheck className="h-4 w-4" />
          }
        )
      } else {
        toast.error('Erreur lors du changement de statut')
      }
    } catch (error) {
      console.error('Error toggling security:', error)
      toast.error('Erreur de connexion')
    } finally {
      setIsLoading(false)
    }
  }

  const handleScheduleUpdate = async (schedule: { enabled: boolean; start_time: string; end_time: string }) => {
    try {
      const response = await fetch('http://localhost:5000/api/security/schedule', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(schedule),
      })

      if (response.ok) {
        const newStatus = {
          ...status,
          schedule_enabled: schedule.enabled,
          schedule_start: schedule.start_time,
          schedule_end: schedule.end_time,
        }
        setStatus(newStatus)
        onStatusChange?.(newStatus)
        setIsScheduleModalOpen(false)

        toast.success('Planning mis à jour avec succès')
      } else {
        toast.error('Erreur lors de la mise à jour du planning')
      }
    } catch (error) {
      console.error('Error updating schedule:', error)
      toast.error('Erreur de connexion')
    }
  }

  const getStatusIcon = () => {
    if (status.enabled) {
      return <ShieldCheck className="h-5 w-5 text-green-600" />
    }
    return <ShieldX className="h-5 w-5 text-red-600" />
  }

  const getStatusBadge = () => {
    if (status.enabled) {
      return (
        <Badge variant="default" className="bg-green-600 hover:bg-green-700">
          <Shield className="h-3 w-3 mr-1" />
          Actif
        </Badge>
      )
    }
    return (
      <Badge variant="destructive">
        <ShieldX className="h-3 w-3 mr-1" />
        Inactif
      </Badge>
    )
  }

  return (
    <div className="bg-card rounded-lg p-4 shadow-sm border space-y-4">
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {getStatusIcon()}
          <div>
            <h3 className="font-semibold">Mode Sécurité</h3>
            <p className="text-sm text-muted-foreground">Contrôle de la détection de mouvements</p>
          </div>
        </div>
        {getStatusBadge()}
      </div>

      {/* Contrôles */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Switch
            checked={status.enabled}
            onCheckedChange={toggleSecurity}
            disabled={isLoading}
          />
          <span className="text-sm font-medium">
            {status.enabled ? 'Désactiver' : 'Activer'} la surveillance
          </span>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsScheduleModalOpen(true)}
          className="gap-2"
        >
          <Settings className="h-4 w-4" />
          Planning
        </Button>
      </div>

      {/* Affichage du planning actif */}
      {status.schedule_enabled && (
        <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg">
          <Clock className="h-4 w-4 text-blue-600" />
          <span className="text-sm">
            <strong>Planifié :</strong> {status.schedule_start} → {status.schedule_end}
          </span>
        </div>
      )}

      {/* Modal de configuration du planning */}
      <ScheduleModal
        isOpen={isScheduleModalOpen}
        onClose={() => setIsScheduleModalOpen(false)}
        currentSchedule={{
          enabled: status.schedule_enabled,
          start_time: status.schedule_start,
          end_time: status.schedule_end,
        }}
        onSave={handleScheduleUpdate}
      />
    </div>
  )
}
