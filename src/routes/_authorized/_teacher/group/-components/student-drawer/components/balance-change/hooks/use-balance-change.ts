import { useTranslate } from '@kanjou/react'
import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'

import type { BalanceChangeReasonsKey } from '#/api/types'

import { useChangeStudentBalanceStudentStudentIdBalanceTransactionsPost } from '#/api/hooks/useChangeStudentBalanceStudentStudentIdBalanceTransactionsPost'
import { useGetBalanceChangeReasonsExtBalanceBalanceChangeReasonsGet } from '#/api/hooks/useGetBalanceChangeReasonsExtBalanceBalanceChangeReasonsGet'
import { getStudentAchievementProgressStudentStudentIdAchievementsGetQueryKey } from '#/api/hooks/useGetStudentAchievementProgressStudentStudentIdAchievementsGet'
import { getStudentByIdStudentStudentIdGetQueryKey } from '#/api/hooks/useGetStudentByIdStudentStudentIdGet'
import { getStudentTransactionHistoryStudentStudentIdTransactionsGetQueryKey } from '#/api/hooks/useGetStudentTransactionHistoryStudentStudentIdTransactionsGet'
import { toast } from '#/components/ui'
import { AwardDirection } from '#/routes/_authorized/_teacher/group/-constants'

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
  const submittingRef = useRef(false)
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined)
  const activeRef = useRef(false)

  const reasonsQuery = useGetBalanceChangeReasonsExtBalanceBalanceChangeReasonsGet()
  const createAwardMutation = useChangeStudentBalanceStudentStudentIdBalanceTransactionsPost()

  const handleDirectionSelect = (selectedDirection: AwardDirection) => {
    if (!props.isEnabled || createAwardMutation.isPending || submittingRef.current) return

    clearTimeout(timeoutRef.current)
    setSelectedReasons([])
    setDirection(selectedDirection)
  }

  useEffect(() => {
    activeRef.current = props.isEnabled

    return () => {
      activeRef.current = false
      clearTimeout(timeoutRef.current)
    }
  }, [props.isEnabled, props.studentId])

  const handleRetryReasons = () => {
    void reasonsQuery.refetch()
  }

  const handleReasonClick = (reason: BalanceChangeReasonsKey) => {
    if (!props.isEnabled || createAwardMutation.isPending || submittingRef.current) return

    clearTimeout(timeoutRef.current)
    const nextReasons = selectedReasons.filter((selectedReason) => selectedReason !== reason)
    if (!selectedReasons.includes(reason)) nextReasons.push(reason)
    setSelectedReasons(nextReasons)

    if (!nextReasons.length) return

    timeoutRef.current = setTimeout(() => {
      if (!activeRef.current || submittingRef.current) return
      const studentId = props.studentId
      submittingRef.current = true
      setSelectedReasons([])
      void (async () => {
        try {
          await createAwardMutation.mutateAsync({
            path: { student_id: studentId },
            body: { reason: nextReasons },
          })
          await Promise.all([
            queryClient.invalidateQueries({
              queryKey: [{ url: '/group/id/:group_id' }],
            }),
            queryClient.invalidateQueries({
              queryKey: getStudentByIdStudentStudentIdGetQueryKey({
                path: { student_id: studentId },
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
          if (activeRef.current) props.onSuccess()
        } catch {
          toast.add({ title: t('award.error'), type: 'error' })
        } finally {
          submittingRef.current = false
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
