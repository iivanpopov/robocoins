import { infiniteQueryOptions } from "@tanstack/react-query"

import { getStudentTransactionHistoryStudentStudentIdTransactionsGet } from "#/api/clients/getStudentTransactionHistoryStudentStudentIdTransactionsGet"
import { getStudentTransactionHistoryStudentStudentIdTransactionsGetQueryKey } from "#/api/hooks/useGetStudentTransactionHistoryStudentStudentIdTransactionsGet"

import { PAGE_SIZE } from "../constants"

export const getRewardHistoryQueryOptions = (studentId: number) => {
  return infiniteQueryOptions({
    queryKey: [
      ...getStudentTransactionHistoryStudentStudentIdTransactionsGetQueryKey({
        path: { student_id: studentId },
      }),
      "infinite",
      { pageSize: PAGE_SIZE },
    ],
    initialPageParam: 0,
    queryFn: (props) =>
      getStudentTransactionHistoryStudentStudentIdTransactionsGet({
        path: { student_id: studentId },
        query: { limit: PAGE_SIZE, offset: props.pageParam },
        signal: props.signal,
        throwOnError: true,
      }).unwrap(),
    getNextPageParam: (lastPage, pages) => {
      if (lastPage.transactions.length < PAGE_SIZE) return undefined
      return pages.reduce((count, page) => count + page.transactions.length, 0)
    },
  })
}
