export interface SecurityStatus {
  enabled: boolean
  schedule_enabled: boolean
  schedule_start: string
  schedule_end: string
}

export interface ScheduleConfig {
  enabled: boolean
  start_time: string
  end_time: string
}
