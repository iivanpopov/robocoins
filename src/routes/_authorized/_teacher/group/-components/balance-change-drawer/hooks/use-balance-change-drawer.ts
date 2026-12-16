import { useTranslate } from '@kanjou/react'
import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

import type { BalanceChangeReasonsKey } from '#/api/types'

import { useChangeStudentBalanceStudentStudentIdBalanceTransactionsPost } from '#/api/hooks/useChangeStudentBalanceStudentStudentIdBalanceTransactionsPost'
import { useGetBalanceChangeReasonsExtBalanceBalanceChangeReasonsGet } from '#/api/hooks/useGetBalanceChangeReasonsExtBalanceBalanceChangeReasonsGet'
import { toast } from '#/components/ui'
import { round } from '#/lib/round'
import { invalidateStudentBalanceQueries } from '#/routes/_authorized/-lib/invalidate-student-balance-queries'
import {
  AwardDirection,
  BALANCE_CHANGE_MAX_REWARD_TOTAL,
  STANDARD_REASON_AMOUNTS,
} from '#/routes/_authorized/_teacher/-constants'
import { useReasons } from '#/routes/_authorized/_teacher/-hooks/use-reasons'
import { getGroupReasonsView } from '#/routes/_authorized/_teacher/-lib/reasons-store'

interface UseBalanceChangeDrawerProps {
  studentId: number | null
  groupId: number | null
  onOpenChange: (isOpen: boolean) => void
}

export const useBalanceChangeDrawer = ({
  studentId,
  groupId,
  onOpenChange,
}: UseBalanceChangeDrawerProps) => {
  const t = useTranslate()
  const queryClient = useQueryClient()

  const [direction, setDirection] = useState<AwardDirection>(AwardDirection.Reward)
  const [selectedStandardReasons, setSelectedStandardReasons] = useState<BalanceChangeReasonsKey[]>(
    [],
  )
  const [selectedCustomReasonId, setSelectedCustomReasonId] = useState<string | null>(null)

  const store = useReasons()
  const reasonsQuery = useGetBalanceChangeReasonsExtBalanceBalanceChangeReasonsGet()
  const createAwardMutation = useChangeStudentBalanceStudentStudentIdBalanceTransactionsPost()

  const handleOpenChange = (isNextOpen: boolean) => {
    if (!isNextOpen && createAwardMutation.isPending) return
    onOpenChange(isNextOpen)
  }

  const handleOpenChangeComplete = (isNextOpen: boolean) => {
    if (isNextOpen) return
    setDirection(AwardDirection.Reward)
    setSelectedStandardReasons([])
    setSelectedCustomReasonId(null)
  }

  const customReasons =
    groupId !== null
      ? getGroupReasonsView(store, groupId).effectiveReasons
      : store.global.map((reason) => ({
          id: reason.id,
          title: reason.title,
          amount: reason.amount,
          source: 'local' as const,
        }))

  const isPlus = direction === AwardDirection.Reward
  const isMinus = direction === AwardDirection.Punish

  const standardReasons = (reasonsQuery.data?.reasons ?? [])
    .filter(
      (reason) => (isPlus && reason.type === 'reward') || (isMinus && reason.type === 'punish'),
    )
    .map((reason) => reason.reason)

  const selectedCustomReason = isPlus
    ? (customReasons.find((reason) => reason.id === selectedCustomReasonId) ?? null)
    : null

  const standardTotal = round(
    selectedStandardReasons.reduce(
      (sum, reason) => sum + (STANDARD_REASON_AMOUNTS[reason] ?? 0),
      0,
    ),
    1,
  )
  const totalAmount = round(standardTotal + (selectedCustomReason?.amount ?? 0), 1)

  const hasSelection = !!selectedStandardReasons.length || selectedCustomReason !== null
  const canSubmit = studentId !== null && hasSelection && !createAwardMutation.isPending

  const handleDirectionSelect = (nextDirection: AwardDirection) => {
    if (createAwardMutation.isPending || nextDirection === direction) return
    setSelectedStandardReasons([])
    setSelectedCustomReasonId(null)
    setDirection(nextDirection)
  }

  const handleStandardReasonClick = (reason: BalanceChangeReasonsKey) => {
    if (createAwardMutation.isPending) return
    const isSelected = selectedStandardReasons.includes(reason)
    if (isSelected) {
      setSelectedStandardReasons((prev) => prev.filter((item) => item !== reason))
      return
    }

    const delta = STANDARD_REASON_AMOUNTS[reason] ?? 0
    if (isPlus && round(totalAmount + delta, 1) > BALANCE_CHANGE_MAX_REWARD_TOTAL) return

    setSelectedStandardReasons((prev) => [...prev, reason])
  }

  const handleCustomReasonClick = (id: string) => {
    if (createAwardMutation.isPending || !isPlus) return
    if (selectedCustomReasonId === id) {
      setSelectedCustomReasonId(null)
      return
    }

    const target = customReasons.find((reason) => reason.id === id)
    if (!target) return
    if (round(standardTotal + target.amount, 1) > BALANCE_CHANGE_MAX_REWARD_TOTAL) return

    setSelectedCustomReasonId(id)
  }

  const handleRetryReasons = () => {
    void reasonsQuery.refetch()
  }

  const handleSubmit = async () => {
    if (!canSubmit || studentId === null) return
    try {
      await createAwardMutation.mutateAsync({
        path: { student_id: studentId },
        body: {
          reason: selectedStandardReasons,
          ...(selectedCustomReason
            ? {
                custom_reason: selectedCustomReason.title,
                custom_amount: selectedCustomReason.amount,
              }
            : {}),
        },
      })

      await invalidateStudentBalanceQueries(queryClient, studentId)

      onOpenChange(false)
    } catch {
      toast.add({ title: t('award.error'), type: 'error' })
    }
  }

  const isStandardReasonDisabled = (reason: BalanceChangeReasonsKey) => {
    if (createAwardMutation.isPending) return true
    if (selectedStandardReasons.includes(reason)) return false
    if (!isPlus) return false
    const delta = STANDARD_REASON_AMOUNTS[reason] ?? 0
    return round(totalAmount + delta, 1) > BALANCE_CHANGE_MAX_REWARD_TOTAL
  }

  const isCustomReasonDisabled = (id: string, amount: number) => {
    if (createAwardMutation.isPending) return true
    if (selectedCustomReasonId === id) return false
    return round(standardTotal + amount, 1) > BALANCE_CHANGE_MAX_REWARD_TOTAL
  }

  let reasonTone: 'error' | undefined
  if (isMinus) reasonTone = 'error'

  return {
    state: {
      isPlus,
      isMinus,
      reasonTone,
      standardReasons,
      customReasons,
      selectedStandardReasons,
      selectedCustomReasonId,
      totalAmount,
      hasSelection,
      canSubmit,
    },
    queries: { reasonsQuery },
    mutations: { createAwardMutation },
    functions: {
      handleOpenChange,
      handleOpenChangeComplete,
      handleDirectionSelect,
      handleStandardReasonClick,
      handleCustomReasonClick,
      handleRetryReasons,
      handleSubmit,
      isStandardReasonDisabled,
      isCustomReasonDisabled,
    },
  }
}
