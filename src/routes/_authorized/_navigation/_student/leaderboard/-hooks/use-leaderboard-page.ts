import { useIntersectionObserver } from '#/hooks'

import { useWeeklyLeaderboard } from '../../-components/leaderboard'

export const useLeaderboardPage = () => {
  const { state, queries, functions } = useWeeklyLeaderboard(20)

  const handleIntersection = (entries: IntersectionObserverEntry[]) => {
    if (entries.some((entry) => entry.isIntersecting)) functions.handleLoadMore()
  }

  const intersection = useIntersectionObserver<HTMLDivElement>({
    enabled:
      queries.leaderboard.hasNextPage &&
      !queries.leaderboard.isFetching &&
      !queries.leaderboard.isError,
    rootMargin: '200px',
    onChange: handleIntersection,
  })

  return { refs: { sentinel: intersection.ref }, state, queries, functions }
}
