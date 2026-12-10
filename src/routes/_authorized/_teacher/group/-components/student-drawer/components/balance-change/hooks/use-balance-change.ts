import { useTranslate } from '@kanjou/react'
import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'

import { useChangeStudentBalanceStudentStudentIdBalanceTransactionsPost } from '#/api/hooks/useChangeStudentBalanceStudentStudentIdBalanceTransactionsPost'
import { useGetBalanceChangeReasonsExtBalanceBalanceChangeReasonsGet } from '#/api/hooks/useGetBalanceChangeReasonsExtBalanceBalanceChangeReasonsGet'
import { getGroupByIdGroupIdGroupIdGetQueryKey } from '#/api/hooks/useGetGroupByIdGroupIdGroupIdGet'
import { getStudentAchievementProgressStudentStudentIdAchievementsGetQueryKey } from '#/api/hooks/useGetStudentAchievementProgressStudentStudentIdAchievementsGet'
import { getStudentTransactionHistoryStudentStudentIdTransactionsGetQueryKey } from '#/api/hooks/useGetStudentTransactionHistoryStudentStudentIdTransactionsGet'
import type { BalanceChangeReasonsKey } from '#/api/types'
import { toast } from '#/components/ui'
import { AwardDirection } from '#/routes/_authorized/_teacher/group/-constants/enum'

const REASON_DEBOUNCE_IN_MILLISECONDS = 800

interface UseBalanceChangeProps {
  studentId: number
  groupId: number
  isEnabled: boolean
  onSuccess: () => void
}

export const useBalanceChange = (props: UseBalanceChangeProps) => {
  const t = useTranslate()
  const queryClient = useQueryClient()

  const [direction, setDirection] = useState<AwardDirection>(AwardDirection.Reward)
  const [selectedReasons, setSelectedReasons] = useState<BalanceChangeReasonsKey[]>([])
  const submittingReference = useRef(false)
  const timeoutReference = useRef<ReturnType<typeof setTimeout>>(undefined)
  const activeReference = useRef(false)

  const reasonsQuery = useGetBalanceChangeReasonsExtBalanceBalanceChangeReasonsGet()
  const createAwardMutation = useChangeStudentBalanceStudentStudentIdBalanceTransactionsPost()

  const handleDirectionSelect = (selectedDirection: AwardDirection) => {
    if (!props.isEnabled || createAwardMutation.isPending || submittingReference.current) return

    clearTimeout(timeoutReference.current)
    setSelectedReasons([])
    setDirection(selectedDirection)
  }

  useEffect(() => {
    activeReference.current = props.isEnabled

    return () => {
      activeReference.current = false
      clearTimeout(timeoutReference.current)
    }
  }, [props.isEnabled, props.studentId])

  const handleRetryReasons = () => {
    void reasonsQuery.refetch()
  }

  const handleReasonClick = (reason: BalanceChangeReasonsKey) => {
    if (!props.isEnabled || createAwardMutation.isPending || submittingReference.current) return

    clearTimeout(timeoutReference.current)
    const nextReasons = selectedReasons.filter((selectedReason) => selectedReason !== reason)
    if (!selectedReasons.includes(reason)) nextReasons.push(reason)
    setSelectedReasons(nextReasons)

    if (!nextReasons.length) return

    timeoutReference.current = setTimeout(() => {
      if (!activeReference.current || submittingReference.current) return
      const studentId = props.studentId
      submittingReference.current = true
      setSelectedReasons([])
      void (async () => {
        try {
          await createAwardMutation.mutateAsync({
            path: { student_id: studentId },
            body: { reason: nextReasons },
          })
          await Promise.all([
            queryClient.invalidateQueries({
              queryKey: getGroupByIdGroupIdGroupIdGetQueryKey({
                path: { group_id: props.groupId },
              }),
            }),
            queryClient.invalidateQueries({
              queryKey: getStudentTransactionHistoryStudentStudentIdTransactionsGetQueryKey({
                path: { student_id: studentId },
              }),
            }),
            queryClient.invalidateQueries({
              queryKey: getStudentAchievementProgressStudentStudentIdAchievementsGetQueryKey({
                path: { student_id: studentId },
              }),
            }),
          ])
          if (activeReference.current) props.onSuccess()
        } catch {
          toast.add({ title: t('award.error'), type: 'error' })
        } finally {
          submittingReference.current = false
          setSelectedReasons([])
        }
      })()
    }, REASON_DEBOUNCE_IN_MILLISECONDS)
  }

  const reasons = (reasonsQuery.data?.reasons ?? [])
    .filter(
      (reason) =>
        (direction === AwardDirection.Reward && reason.type === 'reward') ||
        (direction === AwardDirection.Punish && reason.type === 'punish'),
    )
    .map((reason) => reason.reason)

  const isPlus = direction === AwardDirection.Reward
  const isMinus = direction === AwardDirection.Punish

  let reasonTone: 'error' | undefined
  if (isMinus) reasonTone = 'error'

  return {
    state: { direction, selectedReasons, reasons, isPlus, isMinus, reasonTone },
    queries: { reasonsQuery },
    mutations: { createAwardMutation },
    functions: {
      handleDirectionSelect,
      handleReasonClick,
      handleRetryReasons,
    },
  }
}
