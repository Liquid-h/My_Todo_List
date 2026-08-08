import type { Activity, ActivityRecord } from '../types'
import { dateDiffDays, inRange, parseDateKey, startOfWeekMonday } from './date'

const SUCCESS_LEVELS = new Set(['NORMAL', 'MINIMUM', 'EMERGENCY'])

export const isSuccess = (level: ActivityRecord['level']): boolean => SUCCESS_LEVELS.has(level)

export const getActivityWeeklySuccess = (records: ActivityRecord[], activityId: string, now: Date): number => {
  const start = startOfWeekMonday(now)
  const end = new Date(start)
  end.setDate(start.getDate() + 6)

  return records.filter((record) => record.activityId === activityId && isSuccess(record.level) && inRange(record.date, start, end)).length
}

const sortByDate = (records: ActivityRecord[]): ActivityRecord[] => {
  return [...records].sort((a, b) => a.date.localeCompare(b.date))
}

export const getActivityStreak = (records: ActivityRecord[], activityId: string): { current: number; best: number } => {
  const target = sortByDate(records.filter((record) => record.activityId === activityId))

  let best = 0
  let currentRun = 0
  let lastSuccessDate: string | null = null

  for (const record of target) {
    if (isSuccess(record.level)) {
      if (lastSuccessDate && dateDiffDays(lastSuccessDate, record.date) === 1) {
        currentRun += 1
      } else {
        currentRun = 1
      }
      lastSuccessDate = record.date
      best = Math.max(best, currentRun)
    } else {
      currentRun = 0
      lastSuccessDate = null
    }
  }

  return { current: currentRun, best }
}

export const getOverallStreak = (records: ActivityRecord[]): { current: number; best: number } => {
  const successDays = [...new Set(records.filter((record) => isSuccess(record.level)).map((record) => record.date))].sort((a, b) =>
    a.localeCompare(b),
  )

  let best = 0
  let current = 0
  let previousDate: string | null = null

  for (const day of successDays) {
    if (previousDate && dateDiffDays(previousDate, day) === 1) {
      current += 1
    } else {
      current = 1
    }

    previousDate = day
    best = Math.max(best, current)
  }

  return { current, best }
}

export const isReturnDay = (records: ActivityRecord[], activityId: string, date: string): boolean => {
  const latestSuccess = sortByDate(records)
    .filter((record) => record.activityId === activityId && isSuccess(record.level) && record.date < date)
    .at(-1)

  if (!latestSuccess) {
    return false
  }

  return dateDiffDays(latestSuccess.date, date) >= 2
}

export const getHistoryRange = (records: ActivityRecord[], mode: 'week' | 'month', now: Date): ActivityRecord[] => {
  if (mode === 'week') {
    const start = startOfWeekMonday(now)
    const end = new Date(start)
    end.setDate(start.getDate() + 6)
    return sortByDate(records.filter((record) => inRange(record.date, start, end))).reverse()
  }

  const month = now.getMonth()
  const year = now.getFullYear()
  return sortByDate(records.filter((record) => {
    const date = parseDateKey(record.date)
    return date.getFullYear() === year && date.getMonth() === month
  })).reverse()
}

export const getWeeklySummary = (records: ActivityRecord[], activities: Activity[], now: Date) => {
  return activities.map((activity) => {
    const completed = getActivityWeeklySuccess(records, activity.id, now)
    return {
      activity,
      completed,
      remaining: Math.max(activity.weeklyGoal - completed, 0),
      done: completed >= activity.weeklyGoal,
    }
  })
}
