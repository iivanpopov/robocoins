import { useGetAchievementsAchievementsGet } from '#/api/hooks/useGetAchievementsAchievementsGet'
import { sortAchievementsByThreshold } from '#/routes/_authorized/-lib/sort-achievements-by-threshold'

export const useAdminAchievementsPage = () => {
  const achievementsQuery = useGetAchievementsAchievementsGet({
    query: { throwOnError: true, retry: false },
  })

  const handleRetry = () => {
    void achievementsQuery.refetch()
  }

  const achievements = sortAchievementsByThreshold(achievementsQuery.data ?? [])

  return {
    state: {
      achievements,
      isPending: achievementsQuery.isPending,
      isError: achievementsQuery.isError,
      isFetching: achievementsQuery.isFetching,
    },
    queries: { achievements: achievementsQuery },
    functions: { handleRetry },
  }
}
