import { expect, it } from 'vite-plus/test'

import { getISOWeek, getKyivDate, getKyivWeekday, kyivWallClockToEpoch } from './date'

it('Should format numeric epoch timestamp as Kyiv calendar date in getKyivDate', () => {
  expect(getKyivDate(Date.UTC(2026, 0, 15, 12, 0))).toBe('2026-01-15')
})

it('Should format ISO string and shift day across UTC midnight in winter and summer in getKyivDate', () => {
  const cases = [
    { value: '2026-01-15T21:30:00Z', expected: '2026-01-15' },
    { value: '2026-01-15T22:30:00Z', expected: '2026-01-16' },
    { value: '2026-07-15T20:30:00Z', expected: '2026-07-15' },
    { value: '2026-07-15T21:30:00Z', expected: '2026-07-16' },
  ]

  cases.forEach(({ value, expected }) => {
    expect(getKyivDate(value)).toBe(expected)
  })
})

it('Should return Kyiv weekday for numeric and ISO string inputs across day boundary in getKyivWeekday', () => {
  expect(getKyivWeekday(Date.UTC(2026, 0, 15, 12, 0))).toBe(4)
  expect(getKyivWeekday('2026-02-28T22:30:00Z')).toBe(0)
})

it('Should convert winter and summer Kyiv wall clock times to UTC epoch in kyivWallClockToEpoch', () => {
  expect(kyivWallClockToEpoch('2026-01-15', 14, 30)).toBe(Date.UTC(2026, 0, 15, 12, 30))
  expect(kyivWallClockToEpoch('2026-07-15', 14, 30)).toBe(Date.UTC(2026, 6, 15, 11, 30))
})

it('Should resolve wall clock times accurately on DST transition days in kyivWallClockToEpoch', () => {
  expect(kyivWallClockToEpoch('2026-03-29', 4, 30)).toBe(Date.UTC(2026, 2, 29, 1, 30))
  expect(kyivWallClockToEpoch('2026-10-25', 2, 30)).toBe(Date.UTC(2026, 9, 24, 23, 30))
})

it('Should return ISO week number for regular date in getISOWeek', () => {
  expect(getISOWeek('2026-07-15')).toBe(29)
})

it('Should resolve ISO week across year boundaries including week 1 and week 52/53 in getISOWeek', () => {
  const cases = [
    { date: '2025-12-29', expected: 1 },
    { date: '2023-01-01', expected: 52 },
    { date: '2020-12-31', expected: 53 },
  ]

  cases.forEach(({ date, expected }) => {
    expect(getISOWeek(date)).toBe(expected)
  })
})
