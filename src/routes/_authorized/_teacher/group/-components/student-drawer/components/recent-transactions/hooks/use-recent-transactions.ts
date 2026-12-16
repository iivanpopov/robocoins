import { useTranslate } from '@kanjou/react'
import { useQueryClient } from '@tanstack/react-query'
import { useRef, useState } from 'react'

import type { BalanceHistoryResponse, GroupResponse } from '#/api/types'

import { useCancelStudentTransactionStudentTransactionsTransactionIdCancelPost } from '#/api/hooks/useCancelStudentTransactionStudentTransactionsTransactionIdCancelPost'
import { getGroupByIdGroupIdGroupIdGetQueryKey } from '#/api/hooks/useGetGroupByIdGroupIdGroupIdGet'
import { getStudentAchievementProgressStudentStudentIdAchievementsGetQueryKey } from '#/api/hooks/useGetStudentAchievementProgressStudentStudentIdAchievementsGet'
import { getStudentByIdStudentStudentIdGetQueryKey } from '#/api/hooks/useGetStudentByIdStudentStudentIdGet'
import { getStudentTransactionHistoryStudentStudentIdTransactionsGetQueryKey } from '#/api/hooks/useGetStudentTransactionHistoryStudentStudentIdTransactionsGet'
import { useGetStudentTransactionHistoryStudentStudentIdTransactionsGet } from '#/api/hooks/useGetStudentTransactionHistoryStudentStudentIdTransactionsGet'
import { toast } from '#/components/ui'
import {
  compareTransactionsByNewest,
  isTransactionCancellable,
} from '#/routes/-features/transactions'

interface UseRecentTransactionsProps {
  studentId: number
  groupId: number
  isEnabled: boolean
}

export const useRecentTransactions = (props: UseRecentTransactionsProps) => {
  const t = useTranslate()
  const queryClient = useQueryClient()

  const cancellingRef = useRef(false)
  const [exitingTransactionId, setExitingTransactionId] = useState<number | null>(null)

  const transactionsQuery = useGetStudentTransactionHistoryStudentStudentIdTransactionsGet(
    { path: { student_id: props.studentId } },
    { query: { enabled: props.isEnabled } },
  )
  const cancelTransactionMutation =
    useCancelStudentTransactionStudentTransactionsTransactionIdCancelPost<{
      history: BalanceHistoryResponse | undefined
      group: GroupResponse | undefined
    }>({
      mutation: {
        onMutate: async (variables) => {
          const historyQueryKey =
            getStudentTransactionHistoryStudentStudentIdTransactionsGetQueryKey({
              path: { student_id: props.studentId },
            })
          const groupQueryKey = getGroupByIdGroupIdGroupIdGetQueryKey({
            path: { group_id: props.groupId },
          })

          await Promise.all([
            queryClient.cancelQueries({ queryKey: historyQueryKey }),
            queryClient.cancelQueries({ queryKey: groupQueryKey }),
          ])

          const history = queryClient.getQueryData<BalanceHistoryResponse>(historyQueryKey)
          const group = queryClient.getQueryData<GroupResponse>(groupQueryKey)
          const cancelledTransaction = history?.transactions.find(
            (transaction) => transaction.id === variables.path.transaction_id,
          )

          setExitingTransactionId(variables.path.transaction_id)

          if (history && cancelledTransaction && !cancelledTransaction.cancelled_at) {
            queryClient.setQueryData(historyQueryKey, {
              ...history,
              transactions: history.transactions.map((transaction) => {
                if (transaction.id === cancelledTransaction.id) {
                  return { ...transaction, cancelled_at: new Date().toISOString() }
                }
                return transaction
              }),
            })

            if (group) {
              let balanceChange = cancelledTransaction.amount
              if (cancelledTransaction.operation === 'deposit') balanceChange = -balanceChange

              queryClient.setQueryData(groupQueryKey, {
                ...group,
                students: group.students?.map((student) => {
                  if (student.id === props.studentId) {
                    return { ...student, balance: student.balance + balanceChange }
                  }
                  return student
                }),
              })
            }
          }

          return { history, group }
        },
        onError: (_error, _variables, context) => {
          toast.add({ title: t('award.cancel.error'), type: 'error' })
          setExitingTransactionId(null)

          if (context?.history) {
            queryClient.setQueryData(
              getStudentTransactionHistoryStudentStudentIdTransactionsGetQueryKey({
                path: { student_id: props.studentId },
              }),
              context.history,
            )
          }
          if (context?.group) {
            queryClient.setQueryData(
              getGroupByIdGroupIdGroupIdGetQueryKey({
                path: { group_id: props.groupId },
              }),
              context.group,
            )
          }
        },
        onSuccess: async (data) => {
          queryClient.setQueryData(
            getStudentTransactionHistoryStudentStudentIdTransactionsGetQueryKey({
              path: { student_id: props.studentId },
            }),
            (history: typeof transactionsQuery.data) => {
              if (!history) return history

              return {
                ...history,
                transactions: history.transactions.map((transaction) => {
                  if (transaction.id === data.transaction.id) return data.transaction
                  return transaction
                }),
              }
            },
          )
          await Promise.all([
            queryClient.invalidateQueries({
              queryKey: [{ url: '/group/id/:group_id' }],
            }),
            queryClient.invalidateQueries({
              queryKey: getStudentByIdStudentStudentIdGetQueryKey({
                path: { student_id: props.studentId },
              }),
            }),
            queryClient.invalidateQueries({
              queryKey: getStudentTransactionHistoryStudentStudentIdTransactionsGetQueryKey({
                path: { student_id: props.studentId },
              }),
            }),
            queryClient.invalidateQueries({
              queryKey: getStudentAchievementProgressStudentStudentIdAchievementsGetQueryKey({
                path: { student_id: props.studentId },
              }),
            }),
          ])
        },
        onSettled: () => {
          cancellingRef.current = false
        },
      },
    })

  const handleCancel = async (transactionId: number) => {
    if (
      !props.isEnabled ||
      cancellingRef.current ||
      cancelTransactionMutation.isPending ||
      exitingTransactionId !== null
    )
      return

    const transaction = transactionsQuery.data?.transactions.find(
      (transaction) => transaction.id === transactionId && !transaction.cancelled_at,
    )
    if (
      !transaction ||
      transaction.student_id !== props.studentId ||
      !isTransactionCancellable(transaction, props.isEnabled)
    )
      return

    cancellingRef.current = true
    try {
      await cancelTransactionMutation.mutateAsync({ path: { transaction_id: transactionId } })
    } catch {
      return
    }
  }

  const handleExitComplete = (transactionId: number) => {
    setExitingTransactionId((currentTransactionId) => {
      if (currentTransactionId === transactionId) return null
      return currentTransactionId
    })
  }

  const handleRetry = () => {
    void transactionsQuery.refetch()
  }

  const transactions = (transactionsQuery.data?.transactions ?? [])
    .filter((transaction) => !transaction.cancelled_at || transaction.id === exitingTransactionId)
    .toSorted(compareTransactionsByNewest)
    .slice(0, 3)

  return {
    state: { transactions, exitingTransactionId },
    queries: { transactionsQuery },
    mutations: { cancelTransactionMutation },
    functions: {
      handleRetry,
      handleCancel,
      handleExitComplete,
    },
  }
}
