import { useQueryClient } from '@tanstack/react-query'
import { useRef, useState, type SyntheticEvent } from 'react'

import { useCreateCoinEarningAchievementAchievementsPost } from '#/api/hooks/useCreateCoinEarningAchievementAchievementsPost'
import { getAchievementsAchievementsGetQueryKey } from '#/api/hooks/useGetAchievementsAchievementsGet'

import type { AchievementDraft } from '../-lib/achievement-draft'

import {
  createEmptyAchievementDraft,
  getAchievementDraftCoins,
  getAchievementDraftErrors,
  toCreateAchievementRequest,
} from '../-lib/achievement-draft'

export const useCreateAchievementPage = () => {
  const [draft, setDraft] = useState(createEmptyAchievementDraft)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const submissionLockRef = useRef(false)

  const queryClient = useQueryClient()

  const createMutation = useCreateCoinEarningAchievementAchievementsPost({
    mutation: {
      retry: false,
    },
  })

  const handleDraftChange = (nextDraft: AchievementDraft) => {
    setDraft(nextDraft)
    if (createMutation.isError) createMutation.reset()
  }

  const submitDraft = async () => {
    if (submissionLockRef.current || createMutation.isPending) return

    const errors = getAchievementDraftErrors(draft)
    if (Object.keys(errors).length) return

    submissionLockRef.current = true
    try {
      await createMutation.mutateAsync({ body: toCreateAchievementRequest(draft) })
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: getAchievementsAchievementsGetQueryKey(),
        }),
        queryClient.invalidateQueries({
          queryKey: [{ url: '/student/:student_id/achievements' }],
        }),
      ])
    } catch {
      return
    } finally {
      submissionLockRef.current = false
    }
  }

  const handleSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsSubmitted(true)
    void submitDraft()
  }

  const handleRetry = () => {
    if (createMutation.isPending) return
    createMutation.reset()
    void submitDraft()
  }

  const handleCreateAnother = () => {
    createMutation.reset()
    setDraft(createEmptyAchievementDraft())
    setIsSubmitted(false)
  }

  const errors = isSubmitted ? getAchievementDraftErrors(draft) : {}
  const previewCoins = getAchievementDraftCoins(draft)
  const createdAchievement = createMutation.data ?? null

  return {
    state: {
      draft,
      errors,
      previewCoins,
      isSubmitted,
      createdAchievement,
    },
    mutations: { create: createMutation },
    functions: {
      handleDraftChange,
      handleSubmit,
      handleRetry,
      handleCreateAnother,
    },
  }
}
