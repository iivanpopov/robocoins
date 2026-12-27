import { expect, it } from "vite-plus/test"

import type { DailyTaskResponse } from "#/api/types"

import { getMissionWeek } from "./get-mission-week"

const createTask = (overrides: Partial<DailyTaskResponse> = {}): DailyTaskResponse => ({
  id: 1,
  date: "2026-01-14",
  type: "text",
  question: "Question",
  reward: 10,
  ...overrides,
})

it("Should return empty week state when task is missing", () => {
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

it("Should return weekday and undefined weeklyCompleted when task is incomplete without streak", () => {
  expect(getMissionWeek(createTask({ date: "2026-01-14" }))).toStrictEqual({
    weekday: 2,
    completedDays: [false, false, false, false, false, false, false],
    weeklyCompleted: undefined,
    streakDays: 0,
  })
  expect(
    getMissionWeek(createTask({ date: "2026-01-18" }), {
      id: null,
      start_date: null,
      end_date: null,
      days: 0,
    }),
  ).toStrictEqual({
    weekday: 6,
    completedDays: [false, false, false, false, false, false, false],
    weeklyCompleted: undefined,
    streakDays: 0,
  })
})

it("Should mark today as completed without fabricating streakDays when streak is missing", () => {
  expect(
    getMissionWeek(createTask({ date: "2026-01-14", completed_at: "2026-01-14T11:00:00Z" })),
  ).toStrictEqual({
    weekday: 2,
    completedDays: [false, false, true, false, false, false, false],
    weeklyCompleted: 1,
    streakDays: 0,
  })
})

it("Should mark streak days within current week including streaks started in previous week", () => {
  expect(
    getMissionWeek(createTask({ date: "2026-01-14", completed_at: null }), {
      start_date: "2026-01-12T10:00:00Z",
      days: 2,
    }),
  ).toStrictEqual({
    weekday: 2,
    completedDays: [true, true, false, false, false, false, false],
    weeklyCompleted: 2,
    streakDays: 2,
  })

  expect(
    getMissionWeek(createTask({ date: "2026-01-14", completed_at: "2026-01-14T11:00:00Z" }), {
      start_date: "2026-01-10T10:00:00Z",
      days: 5,
    }),
  ).toStrictEqual({
    weekday: 2,
    completedDays: [true, true, true, false, false, false, false],
    weeklyCompleted: 3,
    streakDays: 5,
  })
})

it("Should keep completed days gap-free when active streak start_date drifts or is missing", () => {
  expect(
    getMissionWeek(createTask({ date: "2026-01-14", completed_at: "2026-01-14T11:00:00Z" }), {
      start_date: "2026-01-12T10:00:00Z",
      days: 1,
    }),
  ).toStrictEqual({
    weekday: 2,
    completedDays: [false, false, true, false, false, false, false],
    weeklyCompleted: 1,
    streakDays: 1,
  })

  expect(
    getMissionWeek(createTask({ date: "2026-01-14", completed_at: null }), {
      days: 2,
    }),
  ).toStrictEqual({
    weekday: 2,
    completedDays: [true, true, false, false, false, false, false],
    weeklyCompleted: 2,
    streakDays: 2,
  })
})

it("Should hide current streakDays for ended streaks while keeping completed days of this week", () => {
  expect(
    getMissionWeek(createTask({ date: "2026-01-15", completed_at: null }), {
      id: 7,
      start_date: "2026-01-12T10:00:00Z",
      end_date: "2026-01-13T10:00:00Z",
      days: 2,
    }),
  ).toStrictEqual({
    weekday: 3,
    completedDays: [true, true, false, false, false, false, false],
    weeklyCompleted: 2,
    streakDays: 0,
  })
})

it("Should keep stale un-ended streaks anchored to start_date and treat naive timestamps as UTC", () => {
  expect(
    getMissionWeek(createTask({ date: "2026-01-16", completed_at: null }), {
      id: 8,
      start_date: "2026-01-12T00:00:00",
      days: 2,
    }),
  ).toStrictEqual({
    weekday: 4,
    completedDays: [true, true, false, false, false, false, false],
    weeklyCompleted: 2,
    streakDays: 2,
  })
})
