import type { InvalidateOptions, QueryClient } from "@tanstack/react-query"

import type { MaybeQueryKey } from "#/lib/invalidate-queries"
import { getAllStudentsStudentGetQueryKey } from "#/api/hooks/useGetAllStudentsStudentGet"
import { getBalanceLeaderboardRankStudentLeaderboardBalanceStudentIdGetQueryKey } from "#/api/hooks/useGetBalanceLeaderboardRankStudentLeaderboardBalanceStudentIdGet"
import { getBalanceLeaderboardStudentLeaderboardBalanceGetQueryKey } from "#/api/hooks/useGetBalanceLeaderboardStudentLeaderboardBalanceGet"
import { getStudentAchievementProgressStudentStudentIdAchievementsGetQueryKey } from "#/api/hooks/useGetStudentAchievementProgressStudentStudentIdAchievementsGet"
import { getStudentBalanceByIdStudentStudentIdBalanceGetQueryKey } from "#/api/hooks/useGetStudentBalanceByIdStudentStudentIdBalanceGet"
import { getStudentByIdStudentStudentIdGetQueryKey } from "#/api/hooks/useGetStudentByIdStudentStudentIdGet"
import { getStudentRewardProgressStudentStudentIdRewardProgressGetQueryKey } from "#/api/hooks/useGetStudentRewardProgressStudentStudentIdRewardProgressGet"
import { getStudentTransactionHistoryStudentStudentIdTransactionsGetQueryKey } from "#/api/hooks/useGetStudentTransactionHistoryStudentStudentIdTransactionsGet"
import { getTeacherGroupsTeacherGroupsGetQueryKey } from "#/api/hooks/useGetTeacherGroupsTeacherGroupsGet"
import { invalidateQueries } from "#/lib/invalidate-queries"

export interface InvalidateStudentBalanceQueriesOptions {
  extraKeys?: readonly MaybeQueryKey[]
  shouldThrowOnError?: boolean
  shouldCancelRefetch?: boolean
}

export const invalidateStudentBalanceQueries = (
  queryClient: QueryClient,
  studentIds: number | readonly number[],
  options: InvalidateStudentBalanceQueriesOptions = {},
) => {
  const uniqueStudentIds = [...new Set(typeof studentIds === "number" ? [studentIds] : studentIds)]

  const invalidateOptions: InvalidateOptions | undefined =
    options.shouldThrowOnError !== undefined || options.shouldCancelRefetch !== undefined
      ? {
          throwOnError: options.shouldThrowOnError,
          cancelRefetch: options.shouldCancelRefetch,
        }
      : undefined

  return invalidateQueries(
    queryClient,
    [
      ...uniqueStudentIds.flatMap((studentId) => {
        const path = { student_id: studentId }

        return [
          getStudentBalanceByIdStudentStudentIdBalanceGetQueryKey({ path }),
          getStudentAchievementProgressStudentStudentIdAchievementsGetQueryKey({ path }),
          getStudentRewardProgressStudentStudentIdRewardProgressGetQueryKey({ path }),
          getBalanceLeaderboardRankStudentLeaderboardBalanceStudentIdGetQueryKey({ path }),
          getStudentTransactionHistoryStudentStudentIdTransactionsGetQueryKey({ path }),
          getStudentByIdStudentStudentIdGetQueryKey({ path }),
        ]
      }),
      getAllStudentsStudentGetQueryKey(),
      getBalanceLeaderboardStudentLeaderboardBalanceGetQueryKey(),
      getTeacherGroupsTeacherGroupsGetQueryKey(),
      [{ url: "/group/id/:group_id" }],
      [{ url: "/group/name/:name" }],
      [{ url: "/group/course/:course_id" }],
      [{ url: "/teacher/course/:course_id/groups" }],
      ...(options.extraKeys ?? []),
    ],
    invalidateOptions,
  )
}
