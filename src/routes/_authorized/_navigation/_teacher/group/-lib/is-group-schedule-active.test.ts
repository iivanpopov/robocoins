import { expect, it } from 'vite-plus/test'

import { Weekday } from '#/routes/-constants/enum'

import { isGroupScheduleActive } from './is-group-schedule-active'

const SCHEDULE = {
  weekday: Weekday.Thursday,
  time: '14:30 – 16:20',
  startMinutes: 14 * 60 + 30,
  durationMinutes: 110,
}

it('Should return false when now or schedule is missing or invalid', () => {
  const validNow = new Date('2026-01-15T13:15:00Z')

  expect(isGroupScheduleActive(SCHEDULE, null)).toBe(false)
  expect(isGroupScheduleActive(SCHEDULE, new Date('invalid'))).toBe(false)
  expect(
    isGroupScheduleActive(
      { weekday: undefined, time: '', startMinutes: undefined, durationMinutes: undefined },
      validNow,
    ),
  ).toBe(false)
})

it('Should return true when now is inside scheduled Kyiv lesson window', () => {
  expect(isGroupScheduleActive(SCHEDULE, new Date('2026-01-15T12:30:00Z'))).toBe(true)
  expect(isGroupScheduleActive(SCHEDULE, new Date('2026-01-15T13:15:00Z'))).toBe(true)
})

it('Should return false before lesson start, at lesson end, and on another weekday', () => {
  expect(isGroupScheduleActive(SCHEDULE, new Date('2026-01-15T12:29:59Z'))).toBe(false)
  expect(isGroupScheduleActive(SCHEDULE, new Date('2026-01-15T14:20:00Z'))).toBe(false)
  expect(isGroupScheduleActive(SCHEDULE, new Date('2026-01-16T13:15:00Z'))).toBe(false)
})
