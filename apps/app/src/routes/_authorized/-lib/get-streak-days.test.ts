import { expect, it } from "vite-plus/test"

import { getStreakDays, hasStreakData, isStreakActive } from "./get-streak-days"

it("Should treat missing or empty streak payloads as absent", () => {
  const emptyStreak = { id: null, start_date: null, end_date: null, days: 0 }

  expect(hasStreakData()).toBe(false)
  expect(hasStreakData(null)).toBe(false)
  expect(hasStreakData({})).toBe(false)
  expect(hasStreakData(emptyStreak)).toBe(false)
  expect(isStreakActive(emptyStreak)).toBe(false)
  expect(getStreakDays(emptyStreak)).toBe(0)
})

it("Should treat ended streaks as present data but inactive with zero current days", () => {
  const endedStreak = {
    id: 12,
    start_date: "2026-01-10T10:00:00Z",
    end_date: "2026-01-13T10:00:00Z",
    days: 4,
  }

  expect(hasStreakData(endedStreak)).toBe(true)
  expect(isStreakActive(endedStreak)).toBe(false)
  expect(getStreakDays(endedStreak)).toBe(0)
})

it("Should treat active streaks with zero days as active with zero days", () => {
  const startedStreak = {
    id: 15,
    start_date: "2026-01-14T10:00:00Z",
    end_date: null,
    days: 0,
  }

  expect(hasStreakData(startedStreak)).toBe(true)
  expect(isStreakActive(startedStreak)).toBe(true)
  expect(getStreakDays(startedStreak)).toBe(0)
})

it("Should return positive days for active streaks and clamp negative values", () => {
  expect(getStreakDays({ id: 3, start_date: "2026-01-12T10:00:00Z", days: 5 })).toBe(5)
  expect(getStreakDays({ days: 2 })).toBe(2)
  expect(getStreakDays({ id: 4, days: -3 })).toBe(0)
})
