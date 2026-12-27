import type { DailyTaskResponse, StreakResponse } from "#/api/types"
import { getKyivDate } from "#/lib/date"

import { getStreakDays, hasStreakData } from "./get-streak-days"

const DAY_DURATION = 86_400_000

const toUtcNoon = (date: string) => Date.parse(`${date}T12:00:00Z`)

export const getMissionWeek = (task?: DailyTaskResponse, streak?: StreakResponse) => {
  const taskDate = toUtcNoon(task?.date ?? "")
  const weekday = Number.isFinite(taskDate) ? (new Date(taskDate).getUTCDay() + 6) % 7 : undefined
  const completedDays = Array.from({ length: 7 }, () => false)
  const isCompletedToday = !!task?.completed_at
  const streakDays = getStreakDays(streak)

  if (weekday === undefined) {
    return { weekday, completedDays, weeklyCompleted: undefined, streakDays }
  }

  const weekStart = taskDate - weekday * DAY_DURATION
  const yesterday = taskDate - DAY_DURATION
  const rawDays = Math.max(0, streak?.days ?? 0)
  const hasStreak = hasStreakData(streak)
  const hasWeeklyProgress = hasStreak || isCompletedToday

  if (rawDays > 0 && hasStreak) {
    const streakStart = streak.start_date ? toUtcNoon(getKyivDate(streak.start_date)) : Number.NaN
    const streakEnd = streak.end_date ? toUtcNoon(getKyivDate(streak.end_date)) : Number.NaN

    let firstCompletedDate: number
    let lastCompletedDate: number

    if (Number.isFinite(streakEnd)) {
      lastCompletedDate = Math.min(streakEnd, yesterday)
      firstCompletedDate = Number.isFinite(streakStart)
        ? Math.max(streakStart, streakEnd - (rawDays - 1) * DAY_DURATION)
        : streakEnd - (rawDays - 1) * DAY_DURATION
    } else if (isCompletedToday) {
      lastCompletedDate = yesterday
      firstCompletedDate = taskDate - (rawDays - 1) * DAY_DURATION
    } else if (Number.isFinite(streakStart)) {
      firstCompletedDate = streakStart
      lastCompletedDate = Math.min(streakStart + (rawDays - 1) * DAY_DURATION, yesterday)
    } else {
      lastCompletedDate = yesterday
      firstCompletedDate = taskDate - rawDays * DAY_DURATION
    }

    for (let i = 0; i < weekday; i++) {
      const date = weekStart + i * DAY_DURATION
      completedDays[i] = date >= firstCompletedDate && date <= lastCompletedDate
    }
  }

  completedDays[weekday] = isCompletedToday

  const weeklyCompleted = hasWeeklyProgress ? completedDays.filter(Boolean).length : undefined

  return { weekday, completedDays, weeklyCompleted, streakDays }
}
