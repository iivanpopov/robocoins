import { useTranslate } from '@kanjou/react'
import { useQueryClient } from '@tanstack/react-query'
import { useLoaderData, useParams } from '@tanstack/react-router'
import { useRef, useState } from 'react'

import type { BalanceTransactionResponse } from '#/api/types'

import { useCancelStudentTransactionStudentTransactionsTransactionIdCancelPost } from '#/api/hooks/useCancelStudentTransactionStudentTransactionsTransactionIdCancelPost'
import { getStudentAchievementProgressStudentStudentIdAchievementsGetQueryKey } from '#/api/hooks/useGetStudentAchievementProgressStudentStudentIdAchievementsGet'
import { getStudentByIdStudentStudentIdGetQueryKey } from '#/api/hooks/useGetStudentByIdStudentStudentIdGet'
import { getStudentTransactionHistoryStudentStudentIdTransactionsGetQueryKey } from '#/api/hooks/useGetStudentTransactionHistoryStudentStudentIdTransactionsGet'
import { toast } from '#/components/ui'
import {
  getRewardHistoryQueryOptions,
  isTransactionCancellable,
} from '#/routes/-features/transactions'

export const useStudentHistoryPage = () => {
  const params = useParams({
    from: '/_authorized/_teacher/group/$groupId_/student/$studentId/history/',
  })
  const student = useLoaderData({
    from: '/_authorized/_teacher/group/$groupId_/student/$studentId/history/',
  })
  const t = useTranslate()
  const queryClient = useQueryClient()

  const [transaction, setTransaction] = useState<BalanceTransactionResponse | null>(null)
  const cancellingRef = useRef(false)

  const cancelTransactionMutation =
    useCancelStudentTransactionStudentTransactionsTransactionIdCancelPost()

  const handleCancel = (transactionId: number) => {
    if (cancellingRef.current || cancelTransactionMutation.isPending) return

    const history = queryClient.getQueryData(getRewardHistoryQueryOptions(student.id).queryKey)
    const selectedTransaction = history?.pages
      .flatMap((page) => page.transactions)
      .find((value) => value.id === transactionId)

    if (
      !selectedTransaction ||
      selectedTransaction.student_id !== student.id ||
      !isTransactionCancellable(selectedTransaction, true)
    )
      return

    setTransaction(selectedTransaction)
  }

  const handleConfirmCancel = async () => {
    if (cancellingRef.current || cancelTransactionMutation.isPending || !transaction) return
    if (!isTransactionCancellable(transaction, true)) {
      setTransaction(null)
      toast.add({ title: t('award.cancel.locked'), type: 'error' })
      return
    }

    cancellingRef.current = true
    try {
      await cancelTransactionMutation.mutateAsync({ path: { transaction_id: transaction.id } })
      setTransaction(null)
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: getStudentTransactionHistoryStudentStudentIdTransactionsGetQueryKey({
            path: { student_id: student.id },
          }),
        }),
        queryClient.invalidateQueries({
          queryKey: getStudentAchievementProgressStudentStudentIdAchievementsGetQueryKey({
            path: { student_id: student.id },
          }),
        }),
        queryClient.invalidateQueries({
          queryKey: getStudentByIdStudentStudentIdGetQueryKey({
            path: { student_id: student.id },
          }),
        }),
        queryClient.invalidateQueries({
          queryKey: [{ url: '/group/id/:group_id' }],
        }),
      ])
    } catch {
      toast.add({ title: t('award.cancel.error'), type: 'error' })
    } finally {
      cancellingRef.current = false
    }
  }

  const handleCancelOpenChange = (isOpen: boolean) => {
    if (!isOpen && !cancellingRef.current && !cancelTransactionMutation.isPending) {
      setTransaction(null)
    }
  }

  return {
    state: {
      studentId: student.id,
      studentName: student.name,
      groupId: params.groupId,
      transaction,
    },
    mutations: { cancelTransactionMutation },
    functions: { handleCancel, handleConfirmCancel, handleCancelOpenChange },
  }
}
