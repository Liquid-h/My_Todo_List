import { createDefaultData, defaultActivities, STORAGE_KEY } from '../data/defaults'
import type { Activity, ActivityRecord, AppData, CompletionLevel, Settings } from '../types'

const LEVELS: CompletionLevel[] = ['NORMAL', 'MINIMUM', 'EMERGENCY', 'NOT_DONE']
const DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/

const isValidISODate = (value: string): boolean => !Number.isNaN(Date.parse(value))

const isActivity = (value: unknown): value is Activity => {
  if (!value || typeof value !== 'object') return false
  const candidate = value as Activity
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.name === 'string' &&
    Number.isInteger(candidate.weeklyGoal) &&
    candidate.weeklyGoal > 0 &&
    candidate.description !== undefined &&
    typeof candidate.description.NORMAL === 'string' &&
    typeof candidate.description.MINIMUM === 'string' &&
    typeof candidate.description.EMERGENCY === 'string'
  )
}

const isRecord = (value: unknown): value is ActivityRecord => {
  if (!value || typeof value !== 'object') return false
  const candidate = value as ActivityRecord

  return (
    typeof candidate.id === 'string' &&
    typeof candidate.activityId === 'string' &&
    typeof candidate.date === 'string' &&
    DATE_KEY_PATTERN.test(candidate.date) &&
    LEVELS.includes(candidate.level) &&
    typeof candidate.note === 'string' &&
    typeof candidate.isReturn === 'boolean' &&
    typeof candidate.createdAt === 'string' &&
    isValidISODate(candidate.createdAt)
  )
}

const isSettings = (value: unknown): value is Settings => {
  if (!value || typeof value !== 'object') return false
  const candidate = value as Settings
  return candidate.weekStartsOn === 'MONDAY'
}

export const isAppData = (value: unknown): value is AppData => {
  if (!value || typeof value !== 'object') return false
  const candidate = value as AppData

  return (
    candidate.version === 1 &&
    Array.isArray(candidate.activities) &&
    candidate.activities.every(isActivity) &&
    Array.isArray(candidate.records) &&
    candidate.records.every(isRecord) &&
    isSettings(candidate.settings)
  )
}

export const loadAppData = (): AppData => {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) {
    return createDefaultData()
  }

  try {
    const parsed: unknown = JSON.parse(raw)
    if (isAppData(parsed)) {
      return parsed
    }
  } catch {
    return createDefaultData()
  }

  return createDefaultData()
}

export const saveAppData = (data: AppData): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

export const resetAppData = (): AppData => {
  const data = createDefaultData()
  data.activities = defaultActivities
  saveAppData(data)
  return data
}
