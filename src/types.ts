export type CompletionLevel = 'NORMAL' | 'MINIMUM' | 'EMERGENCY' | 'NOT_DONE'

export interface Activity {
  id: string
  name: string
  weeklyGoal: number
  description: {
    NORMAL: string
    MINIMUM: string
    EMERGENCY: string
  }
}

export interface ActivityRecord {
  id: string
  activityId: string
  date: string
  level: CompletionLevel
  note: string
  isReturn: boolean
  createdAt: string
}

export interface Settings {
  weekStartsOn: 'MONDAY'
}

export interface AppData {
  version: 1
  activities: Activity[]
  records: ActivityRecord[]
  settings: Settings
}
