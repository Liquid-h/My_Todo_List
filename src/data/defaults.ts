import type { Activity, AppData } from '../types'

export const STORAGE_KEY = 'restart_app_data'

export const defaultActivities: Activity[] = [
  {
    id: 'unity-dev',
    name: 'Unity 개발',
    weeklyGoal: 4,
    description: {
      NORMAL: '60~120분 개발',
      MINIMUM: '20분 개발',
      EMERGENCY: '프로젝트를 열고 5분 이상 작업',
    },
  },
  {
    id: 'workout',
    name: '운동',
    weeklyGoal: 3,
    description: {
      NORMAL: '평소 운동 루틴',
      MINIMUM: '30분 운동',
      EMERGENCY: '운동 장소에 가서 운동 1개 수행',
    },
  },
  {
    id: 'algorithm',
    name: '알고리즘',
    weeklyGoal: 2,
    description: {
      NORMAL: '문제 2개',
      MINIMUM: '문제 1개',
      EMERGENCY: '문제 하나를 읽고 풀이 방향 생각하기',
    },
  },
  {
    id: 'sqld-study',
    name: 'SQLD / 학습',
    weeklyGoal: 2,
    description: {
      NORMAL: '60분 이상 학습',
      MINIMUM: '20분 학습',
      EMERGENCY: '교재 또는 강의를 5분 이상 시작',
    },
  },
]

export const createDefaultData = (): AppData => ({
  version: 1,
  activities: defaultActivities,
  records: [],
  settings: {
    weekStartsOn: 'MONDAY',
  },
})
