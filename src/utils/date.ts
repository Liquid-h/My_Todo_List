const pad = (value: number): string => String(value).padStart(2, '0')

export const toDateKey = (date: Date): string => {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export const parseDateKey = (value: string): Date => {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day))
}

export const dateDiffDays = (from: string, to: string): number => {
  const fromDate = parseDateKey(from)
  const toDate = parseDateKey(to)
  const milliseconds = toDate.getTime() - fromDate.getTime()
  return Math.round(milliseconds / 86_400_000)
}

export const startOfWeekMonday = (date: Date): Date => {
  const cloned = new Date(date)
  const day = cloned.getDay()
  const distance = day === 0 ? -6 : 1 - day
  cloned.setDate(cloned.getDate() + distance)
  cloned.setHours(0, 0, 0, 0)
  return cloned
}

export const endOfWeekSunday = (date: Date): Date => {
  const start = startOfWeekMonday(date)
  const end = new Date(start)
  end.setDate(start.getDate() + 6)
  return end
}

export const inRange = (value: string, from: Date, to: Date): boolean => {
  const target = parseDateKey(value)
  return target >= parseDateKey(toDateKey(from)) && target <= parseDateKey(toDateKey(to))
}
