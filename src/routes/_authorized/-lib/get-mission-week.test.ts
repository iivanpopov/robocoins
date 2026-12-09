import { expect, it } from 'vite-plus/test'

import type { DailyTaskResponse } from '#/api/types'

import { getMissionWeek } from './get-mission-week'

const createTask = (overrides: Partial<DailyTaskResponse> = {}): DailyTaskResponse => ({
  id: 1,
  date: '2026-01-14',
  type: 'text',
  question: 'Question',
  reward: 10,
  ...overrides,
})

it('Should return empty week state when task is missing', () => {
  expect(getMissionWeek()).toStrictEqual({
    weekday: undefined,
    completedDays: [false, false, false, false, false, false, false],
    weeklyCompleted: undefined,
    streakDays: 0,
  })
  expect(getMissionWeek(undefined, { days: 4 })).toStrictEqual({
    weekday: undefined,
    completedDays: [false, false, false, false, false, false, false],
    weeklyCompleted: undefined,
    streakDays: 4,
  })
})

it('Should return weekday and undefined weeklyCompleted when task is incomplete without streak', () => {
  expect(getMissionWeek(createTask({ date: '2026-01-14' }))).toStrictEqual({
    weekday: 2,
    completedDays: [false, false, false, false, false, false, false],
    weeklyCompleted: undefined,
    streakDays: 0,
  })
  expect(getMissionWeek(createTask({ date: '2026-01-18' }))).toStrictEqual({
    weekday: 6,
    completedDays: [false, false, false, false, false, false, false],
    weeklyCompleted: undefined,
    streakDays: 0,
  })
})

it('Should mark today as completed and raise streakDays to 1 when today task is completed without streak', () => {
  expect(
    getMissionWeek(createTask({ date: '2026-01-14', completed_at: '2026-01-14T11:00:00Z' })),
  ).toStrictEqual({
    weekday: 2,
    completedDays: [false, false, true, false, false, false, false],
    weeklyCompleted: 1,
    streakDays: 1,
  })
})

it('Should mark streak days within current week including streaks started in previous week', () => {
  expect(
    getMissionWeek(createTask({ date: '2026-01-14', completed_at: null }), {
      start_date: '2026-01-12T10:00:00Z',
      days: 2,
    }),
  ).toStrictEqual({
    weekday: 2,
    completedDays: [true, true, false, false, false, false, false],
    weeklyCompleted: 2,
    streakDays: 2,
  })

  expect(
    getMissionWeek(createTask({ date: '2026-01-14', completed_at: '2026-01-14T11:00:00Z' }), {
      start_date: '2026-01-10T10:00:00Z',
      days: 5,
    }),
  ).toStrictEqual({
    weekday: 2,
    completedDays: [true, true, true, false, false, false, false],
    weeklyCompleted: 3,
    streakDays: 5,
  })
})
