import type { DailyTaskResponse, StreakResponse } from "#/api/types"
import { getKyivDate } from "#/lib/date"

import { getStreakDays } from "./get-streak-days"

const DAY_DURATION = 86_400_000

export const getMissionWeek = (task?: DailyTaskResponse, streak?: StreakResponse) => {
  const taskDate = Date.parse(`${task?.date}T12:00:00Z`)
  const weekday = Number.isFinite(taskDate) ? (new Date(taskDate).getUTCDay() + 6) % 7 : undefined
  const completedDays = Array.from({ length: 7 }, () => false)
  const streakDays = Math.max(getStreakDays(streak), task?.completed_at ? 1 : 0)

  if (weekday === undefined) {
    return { weekday, completedDays, weeklyCompleted: undefined, streakDays }
  }

  const weekStart = taskDate - weekday * DAY_DURATION
  const streakStart = streak?.start_date
    ? Date.parse(`${getKyivDate(streak.start_date)}T12:00:00Z`)
    : Number.NaN
  const streakEnd = streak?.end_date
    ? Date.parse(`${getKyivDate(streak.end_date)}T12:00:00Z`)
    : Number.NaN
  const hasWeeklyProgress = !!streak || !!task?.completed_at

  if (streakDays > 0 && Number.isFinite(streakStart)) {
    let lastCompletedDate = streakStart + (streakDays - 1) * DAY_DURATION
    if (Number.isFinite(streakEnd)) lastCompletedDate = Math.min(lastCompletedDate, streakEnd)

    for (let i = 0; i < weekday; i++) {
      const date = weekStart + i * DAY_DURATION
      completedDays[i] = date >= streakStart && date <= lastCompletedDate
    }
  }

  completedDays[weekday] = !!task?.completed_at

  const weeklyCompleted = hasWeeklyProgress ? completedDays.filter(Boolean).length : undefined

  return { weekday, completedDays, weeklyCompleted, streakDays }
}
