import { useMemo, useState, type ChangeEvent } from 'react'
import './index.css'
import { resetAppData, saveAppData, loadAppData, isAppData } from './storage/appStorage'
import type { Activity, ActivityRecord, AppData, CompletionLevel } from './types'
import { getActivityStreak, getActivityWeeklySuccess, getHistoryRange, getOverallStreak, getWeeklySummary, isReturnDay, isSuccess } from './utils/metrics'
import { endOfWeekSunday, startOfWeekMonday, toDateKey } from './utils/date'

type Tab = 'dashboard' | 'history' | 'settings'

const levelLabel: Record<CompletionLevel, string> = {
  NORMAL: '정상 완료',
  MINIMUM: '최소 완료',
  EMERGENCY: '응급 완료',
  NOT_DONE: '오늘은 못함',
}

const levelColor: Record<CompletionLevel, string> = {
  NORMAL: 'bg-emerald-600',
  MINIMUM: 'bg-blue-600',
  EMERGENCY: 'bg-amber-600',
  NOT_DONE: 'bg-zinc-500',
}

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard')
  const [data, setData] = useState<AppData>(() => loadAppData())
  const [notes, setNotes] = useState<Record<string, string>>({})
  const [historyRange, setHistoryRange] = useState<'week' | 'month'>('week')

  const today = new Date()
  const todayKey = toDateKey(today)
  const weekStart = startOfWeekMonday(today)
  const weekEnd = endOfWeekSunday(today)

  const persistData = (nextData: AppData): void => {
    setData(nextData)
    saveAppData(nextData)
  }

  const getTodayRecord = (activityId: string): ActivityRecord | undefined => {
    return data.records.find((record) => record.activityId === activityId && record.date === todayKey)
  }

  const recordCompletion = (activity: Activity, level: CompletionLevel): void => {
    const current = getTodayRecord(activity.id)
    const note = (notes[activity.id] ?? '').trim()

    const nextRecord: ActivityRecord = {
      id: current?.id ?? `${activity.id}-${todayKey}`,
      activityId: activity.id,
      date: todayKey,
      level,
      note,
      isReturn: isSuccess(level) ? isReturnDay(data.records, activity.id, todayKey) : false,
      createdAt: current?.createdAt ?? new Date().toISOString(),
    }

    const nextRecords = current
      ? data.records.map((record) => (record.id === current.id ? nextRecord : record))
      : [...data.records, nextRecord]

    persistData({ ...data, records: nextRecords })
  }

  const exportData = (): void => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `restart-backup-${todayKey}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  const importData = (event: ChangeEvent<HTMLInputElement>): void => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed: unknown = JSON.parse(String(reader.result))
        if (!isAppData(parsed)) {
          alert('유효하지 않은 백업 파일입니다.')
          return
        }

        if (!window.confirm('현재 데이터를 덮어쓸까요?')) {
          return
        }

        persistData(parsed)
        alert('데이터를 복구했습니다.')
      } catch {
        alert('JSON 파일을 읽을 수 없습니다.')
      }
    }

    reader.readAsText(file)
    event.target.value = ''
  }

  const weeklySummary = useMemo(() => getWeeklySummary(data.records, data.activities, today), [data.activities, data.records, today])
  const overallStreak = useMemo(() => getOverallStreak(data.records), [data.records])
  const historyRecords = useMemo(() => getHistoryRange(data.records, historyRange, today), [data.records, historyRange, today])

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <header className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-zinc-800 pb-4">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">RESTART</h1>
            <p className="text-zinc-400">멈춰도 다시 시작한다.</p>
          </div>
          <div className="text-right text-sm text-zinc-300">
            <p>오늘: {todayKey}</p>
            <p>
              이번 주: {toDateKey(weekStart)} ~ {toDateKey(weekEnd)}
            </p>
          </div>
        </header>

        <nav className="mb-6 flex gap-2">
          {(['dashboard', 'history', 'settings'] as Tab[]).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`rounded-md px-4 py-2 text-sm font-medium capitalize ${
                activeTab === tab ? 'bg-zinc-100 text-zinc-900' : 'bg-zinc-800 text-zinc-200 hover:bg-zinc-700'
              }`}
            >
              {tab}
            </button>
          ))}
        </nav>

        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <section className="grid gap-4 rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 sm:grid-cols-2">
              <div>
                <h2 className="text-lg font-semibold">전체 스트릭</h2>
                <p className="text-sm text-zinc-400">하루 1개 이상 성공 기준</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-semibold">현재 {overallStreak.current}일</p>
                <p className="text-zinc-300">최고 {overallStreak.best}일</p>
              </div>
            </section>

            <section className="space-y-4">
              {data.activities.map((activity) => {
                const todayRecord = getTodayRecord(activity.id)
                const weeklyCount = getActivityWeeklySuccess(data.records, activity.id, today)
                const streak = getActivityStreak(data.records, activity.id)

                return (
                  <article key={activity.id} className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
                    <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-semibold">{activity.name}</h3>
                        <p className="text-sm text-zinc-400">주간 목표 {activity.weeklyGoal}회</p>
                      </div>
                      <div className="text-right text-sm text-zinc-300">
                        <p>
                          이번 주 {weeklyCount}/{activity.weeklyGoal}
                        </p>
                        <p>
                          현재 {streak.current}일 · 최고 {streak.best}일
                        </p>
                      </div>
                    </div>

                    <div className="mb-3 grid gap-2 text-sm text-zinc-300 sm:grid-cols-3">
                      <p>NORMAL: {activity.description.NORMAL}</p>
                      <p>MINIMUM: {activity.description.MINIMUM}</p>
                      <p>EMERGENCY: {activity.description.EMERGENCY}</p>
                    </div>

                    <div className="mb-3 grid gap-2 sm:grid-cols-4">
                      {(['NORMAL', 'MINIMUM', 'EMERGENCY', 'NOT_DONE'] as CompletionLevel[]).map((level) => (
                        <button
                          key={level}
                          type="button"
                          onClick={() => recordCompletion(activity, level)}
                          className={`${levelColor[level]} rounded-md px-3 py-2 text-sm font-medium text-white transition hover:opacity-90`}
                        >
                          {levelLabel[level]}
                        </button>
                      ))}
                    </div>

                    <div className="mb-2">
                      <label htmlFor={`note-${activity.id}`} className="mb-1 block text-sm text-zinc-300">
                        메모
                      </label>
                      <input
                        id={`note-${activity.id}`}
                        type="text"
                        value={notes[activity.id] ?? ''}
                        onChange={(event) => setNotes({ ...notes, [activity.id]: event.target.value })}
                        placeholder="예: 어디까지 진행했는지 간단히"
                        className="w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm outline-none ring-zinc-400 focus:ring"
                      />
                    </div>

                    <p className="text-sm text-zinc-400">
                      오늘 기록: {todayRecord ? `${levelLabel[todayRecord.level]}${todayRecord.isReturn ? ' · RETURN' : ''}` : '없음'}
                    </p>
                  </article>
                )
              })}
            </section>

            <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
              <h2 className="mb-3 text-lg font-semibold">이번 주 요약</h2>
              <ul className="space-y-2 text-sm">
                {weeklySummary.map((item) => (
                  <li key={item.activity.id} className="flex items-center justify-between rounded-md bg-zinc-950 px-3 py-2">
                    <span>{item.activity.name}</span>
                    <span className={item.done ? 'text-emerald-400' : 'text-zinc-300'}>
                      {item.completed}/{item.activity.weeklyGoal} (남음 {item.remaining})
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        )}

        {activeTab === 'history' && (
          <section className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold">History</h2>
              <div className="flex gap-2">
                {(['week', 'month'] as const).map((range) => (
                  <button
                    key={range}
                    type="button"
                    onClick={() => setHistoryRange(range)}
                    className={`rounded-md px-3 py-1 text-sm ${historyRange === range ? 'bg-zinc-100 text-zinc-900' : 'bg-zinc-800 text-zinc-200'}`}
                  >
                    {range === 'week' ? '주간' : '월간'}
                  </button>
                ))}
              </div>
            </div>
            <ul className="space-y-2">
              {historyRecords.length === 0 && <li className="text-sm text-zinc-400">기록이 없습니다.</li>}
              {historyRecords.map((record) => (
                <li key={record.id} className="rounded-md border border-zinc-800 bg-zinc-950 p-3 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span>{record.date}</span>
                    <span className="text-zinc-300">{data.activities.find((activity) => activity.id === record.activityId)?.name}</span>
                  </div>
                  <p className="mt-1">
                    <span className={`mr-2 inline-block rounded px-2 py-0.5 text-xs text-white ${levelColor[record.level]}`}>
                      {record.level}
                    </span>
                    {record.isReturn && <span className="text-amber-300">RETURN</span>}
                  </p>
                  {record.note && <p className="mt-2 text-zinc-300">메모: {record.note}</p>}
                </li>
              ))}
            </ul>
          </section>
        )}

        {activeTab === 'settings' && (
          <section className="space-y-4 rounded-xl border border-zinc-800 bg-zinc-900 p-4">
            <h2 className="text-lg font-semibold">Settings</h2>

            <div className="space-y-2 rounded-md bg-zinc-950 p-3 text-sm">
              <p>데이터 버전: {data.version}</p>
              <p>저장 키: restart_app_data</p>
              <p>활동 수: {data.activities.length}</p>
              <p>기록 수: {data.records.length}</p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={exportData} className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white">
                Export JSON
              </button>

              <label className="cursor-pointer rounded-md bg-zinc-700 px-4 py-2 text-sm font-medium text-white">
                Import JSON
                <input type="file" accept="application/json" onChange={importData} className="hidden" />
              </label>

              <button
                type="button"
                onClick={() => {
                  if (!window.confirm('모든 데이터를 초기화할까요?')) {
                    return
                  }
                  const reset = resetAppData()
                  setData(reset)
                }}
                className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white"
              >
                전체 초기화
              </button>
            </div>
          </section>
        )}
      </div>
    </div>
  )
}

export default App
