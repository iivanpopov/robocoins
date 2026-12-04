import { useGetAchievementsAchievementsGet } from '#/api/hooks/useGetAchievementsAchievementsGet'
import { sortAchievementsByThreshold } from '#/routes/_authorized/-lib'

import { getAchievementRequestError } from '../-lib'

export const useAdminAchievementsPage = () => {
  const achievementsQuery = useGetAchievementsAchievementsGet({
    query: { throwOnError: true, retry: false },
  })

  const handleRetry = () => {
    void achievementsQuery.refetch()
  }

  const achievements = sortAchievementsByThreshold(achievementsQuery.data ?? [])
  const errorMessage = achievementsQuery.isError
    ? getAchievementRequestError(achievementsQuery.error, 'admin.achievements.error.load')
    : null

  return {
    state: {
      achievements,
      isPending: achievementsQuery.isPending,
      isError: achievementsQuery.isError,
      isFetching: achievementsQuery.isFetching,
      errorMessage,
    },
    queries: { achievements: achievementsQuery },
    functions: { handleRetry },
  }
}
