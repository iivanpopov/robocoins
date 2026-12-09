import { useInfiniteQuery } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'

import { compareTransactionsByNewest } from '#/routes/-lib/compare-transactions'

import { getRewardHistoryQueryOptions } from '../lib/get-reward-history-query-options'

export const useRewardHistory = (studentId: number) => {
  const sentinel = useRef<HTMLDivElement>(null)

  const historyQuery = useInfiniteQuery({
    ...getRewardHistoryQueryOptions(studentId),
    throwOnError: true,
  })

  useEffect(() => {
    if (
      !sentinel.current ||
      typeof IntersectionObserver === 'undefined' ||
      !historyQuery.hasNextPage ||
      historyQuery.isFetching ||
      historyQuery.isError
    )
      return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          void historyQuery.fetchNextPage({ cancelRefetch: false })
        }
      },
      { rootMargin: '200px' },
    )
    observer.observe(sentinel.current)
    return () => observer.disconnect()
  }, [
    historyQuery.hasNextPage,
    historyQuery.isFetching,
    historyQuery.isError,
    historyQuery.fetchNextPage,
  ])

  const handleLoadMore = () => {
    if (historyQuery.isFetching) return
    void historyQuery.fetchNextPage({ cancelRefetch: false })
  }

  const handleRetry = () => {
    if (historyQuery.isFetchNextPageError) {
      handleLoadMore()
      return
    }
    void historyQuery.refetch()
  }

  const transactions = Array.from(
    new Map(
      (historyQuery.data?.pages ?? [])
        .flatMap((page) => page.transactions)
        .map((transaction) => [transaction.id, transaction]),
    ).values(),
  ).toSorted(compareTransactionsByNewest)

  return {
    refs: { sentinel },
    state: { transactions },
    queries: { history: historyQuery },
    functions: { handleLoadMore, handleRetry },
  }
}
