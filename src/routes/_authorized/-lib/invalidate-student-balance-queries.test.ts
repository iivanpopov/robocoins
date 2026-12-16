import { QueryClient } from '@tanstack/react-query'
import { expect, it, vi } from 'vite-plus/test'

import { getAllStudentsStudentGetQueryKey } from '#/api/hooks/useGetAllStudentsStudentGet'
import { getBalanceLeaderboardRankStudentLeaderboardBalanceStudentIdGetQueryKey } from '#/api/hooks/useGetBalanceLeaderboardRankStudentLeaderboardBalanceStudentIdGet'
import { getBalanceLeaderboardStudentLeaderboardBalanceGetQueryKey } from '#/api/hooks/useGetBalanceLeaderboardStudentLeaderboardBalanceGet'
import { getStudentAchievementProgressStudentStudentIdAchievementsGetQueryKey } from '#/api/hooks/useGetStudentAchievementProgressStudentStudentIdAchievementsGet'
import { getStudentBalanceByIdStudentStudentIdBalanceGetQueryKey } from '#/api/hooks/useGetStudentBalanceByIdStudentStudentIdBalanceGet'
import { getStudentByIdStudentStudentIdGetQueryKey } from '#/api/hooks/useGetStudentByIdStudentStudentIdGet'
import { getStudentRewardProgressStudentStudentIdRewardProgressGetQueryKey } from '#/api/hooks/useGetStudentRewardProgressStudentStudentIdRewardProgressGet'
import { getStudentTransactionHistoryStudentStudentIdTransactionsGetQueryKey } from '#/api/hooks/useGetStudentTransactionHistoryStudentStudentIdTransactionsGet'
import { getTeacherGroupsTeacherGroupsGetQueryKey } from '#/api/hooks/useGetTeacherGroupsTeacherGroupsGet'

import { invalidateStudentBalanceQueries } from './invalidate-student-balance-queries'

const getExpectedStudentKeys = (studentId: number) => {
  const path = { student_id: studentId }
  return [
    getStudentBalanceByIdStudentStudentIdBalanceGetQueryKey({ path }),
    getStudentAchievementProgressStudentStudentIdAchievementsGetQueryKey({ path }),
    getStudentRewardProgressStudentStudentIdRewardProgressGetQueryKey({ path }),
    getBalanceLeaderboardRankStudentLeaderboardBalanceStudentIdGetQueryKey({ path }),
    getStudentTransactionHistoryStudentStudentIdTransactionsGetQueryKey({ path }),
    getStudentByIdStudentStudentIdGetQueryKey({ path }),
  ]
}

const SHARED_BALANCE_KEYS = [
  getAllStudentsStudentGetQueryKey(),
  getBalanceLeaderboardStudentLeaderboardBalanceGetQueryKey(),
  getTeacherGroupsTeacherGroupsGetQueryKey(),
  [{ url: '/group/id/:group_id' }],
  [{ url: '/group/name/:name' }],
  [{ url: '/group/course/:course_id' }],
  [{ url: '/teacher/course/:course_id/groups' }],
]

it('Should invalidate all student and shared balance query keys for a single student by default', async () => {
  const queryClient = new QueryClient()
  const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries').mockResolvedValue()

  await invalidateStudentBalanceQueries(queryClient, 7)

  const calledKeys = invalidateSpy.mock.calls.map(([filters]) => filters?.queryKey)
  expect(calledKeys).toStrictEqual([...getExpectedStudentKeys(7), ...SHARED_BALANCE_KEYS])
  invalidateSpy.mock.calls.forEach(([, options]) => {
    expect(options).toBeUndefined()
  })
})

it('Should deduplicate student IDs when given an array', async () => {
  const queryClient = new QueryClient()
  const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries').mockResolvedValue()

  await invalidateStudentBalanceQueries(queryClient, [7, 7, 12])

  const calledKeys = invalidateSpy.mock.calls.map(([filters]) => filters?.queryKey)
  expect(calledKeys).toStrictEqual([
    ...getExpectedStudentKeys(7),
    ...getExpectedStudentKeys(12),
    ...SHARED_BALANCE_KEYS,
  ])
})

it('Should append valid extraKeys and omit falsy entries', async () => {
  const queryClient = new QueryClient()
  const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries').mockResolvedValue()

  await invalidateStudentBalanceQueries(queryClient, 7, {
    extraKeys: [['session'], false, null, undefined],
  })

  const calledKeys = invalidateSpy.mock.calls.map(([filters]) => filters?.queryKey)
  expect(calledKeys).toStrictEqual([
    ...getExpectedStudentKeys(7),
    ...SHARED_BALANCE_KEYS,
    ['session'],
  ])
})

it('Should map shouldThrowOnError and shouldCancelRefetch to invalidate options', async () => {
  const queryClient = new QueryClient()
  const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries').mockResolvedValue()

  await invalidateStudentBalanceQueries(queryClient, 7, {
    shouldThrowOnError: true,
    shouldCancelRefetch: false,
  })

  invalidateSpy.mock.calls.forEach(([, options]) => {
    expect(options).toStrictEqual({
      throwOnError: true,
      cancelRefetch: false,
    })
  })
})
