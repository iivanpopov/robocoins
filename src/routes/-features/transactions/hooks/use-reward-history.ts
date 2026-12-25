import { useInfiniteQuery } from "@tanstack/react-query"
import { useEffect, useEffectEvent } from "react"

import { compareTransactionsByNewest } from "../lib/compare-transactions"
import { getRewardHistoryQueryOptions } from "../lib/get-reward-history-query-options"

export const useRewardHistory = (studentId: number, sentinel: HTMLDivElement | null) => {
  const historyQuery = useInfiniteQuery({
    ...getRewardHistoryQueryOptions(studentId),
    throwOnError: true,
  })

  const handleFetchNextPage = useEffectEvent(() => {
    void historyQuery.fetchNextPage({ cancelRefetch: false })
  })

  useEffect(() => {
    if (
      !sentinel ||
      typeof IntersectionObserver === "undefined" ||
      !historyQuery.hasNextPage ||
      historyQuery.isFetching ||
      historyQuery.isError
    ) {
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          handleFetchNextPage()
        }
      },
      { rootMargin: "200px" },
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [sentinel, historyQuery.hasNextPage, historyQuery.isFetching, historyQuery.isError])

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

  const transactions = [
    ...new Map(
      (historyQuery.data?.pages ?? [])
        .flatMap((page) => page.transactions)
        .map((transaction) => [transaction.id, transaction]),
    ).values(),
  ].toSorted(compareTransactionsByNewest)

  return { transactions, query: historyQuery, handleLoadMore, handleRetry }
}
