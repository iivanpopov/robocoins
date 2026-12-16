import { useRouteContext } from '@tanstack/react-router'

import { useGetStudentAchievementProgressStudentStudentIdAchievementsGet } from '#/api/hooks/useGetStudentAchievementProgressStudentStudentIdAchievementsGet'
import { sortAchievementsByThreshold } from '#/routes/_authorized/-lib/sort-achievements-by-threshold'

export const useAchievementsPage = () => {
  const context = useRouteContext({ from: '/_authorized/_navigation/_student/achievements/' })

  const achievementsQuery = useGetStudentAchievementProgressStudentStudentIdAchievementsGet(
    { path: { student_id: context.user!.id } },
    { query: { throwOnError: true, retry: false } },
  )

  const handleRetry = () => {
    void achievementsQuery.refetch()
  }

  const achievements = sortAchievementsByThreshold(achievementsQuery.data?.achievements ?? [])
  const earnedCount = achievements.filter((achievement) => achievement.earned).length
  const earnedCoins = achievementsQuery.data?.earned_coins ?? 0

  return {
    state: {
      achievements,
      earnedCoins,
      earnedCount,
      totalCount: achievements.length,
      isPending: achievementsQuery.isPending,
      isError: achievementsQuery.isError,
      isFetching: achievementsQuery.isFetching,
    },
    queries: { achievements: achievementsQuery },
    functions: { handleRetry },
  }
}
