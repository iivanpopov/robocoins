import type { StreakResponse } from "#/api/types"

export const hasStreakData = (streak?: StreakResponse | null): streak is StreakResponse => {
  if (!streak) return false

  const hasId = streak.id !== null && streak.id !== undefined
  const hasDates = !!streak.start_date || !!streak.end_date
  const hasDays = (streak.days ?? 0) > 0

  return hasId || hasDates || hasDays
}

export const isStreakActive = (streak?: StreakResponse | null): streak is StreakResponse =>
  hasStreakData(streak) && !streak.end_date

export const getStreakDays = (streak?: StreakResponse | null) => {
  if (!streak || streak.end_date) return 0

  return Math.max(0, streak.days ?? 0)
}
