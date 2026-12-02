import { useWeeklyLeaderboard } from '../../-components/leaderboard'

const LEADERBOARD_MAX_ENTRIES = 15

export const useLeaderboardPage = () => {
  const { state, queries, functions } = useWeeklyLeaderboard(LEADERBOARD_MAX_ENTRIES)

  if (queries.leaderboard.isLoadingError) throw queries.leaderboard.error

  return { state, queries, functions }
}
