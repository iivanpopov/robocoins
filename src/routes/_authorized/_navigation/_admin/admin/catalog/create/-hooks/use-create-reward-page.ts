import { useQueryClient } from '@tanstack/react-query'
import { useRef, useState, type SyntheticEvent } from 'react'

import { useCreateRewardRewardsPost } from '#/api/hooks/useCreateRewardRewardsPost'
import { getAllRewardsRewardsGetQueryKey } from '#/api/hooks/useGetAllRewardsRewardsGet'

import type { RewardDraft } from '../../-lib/reward-draft'

import { useRewardImagePicker } from '../../-hooks/use-reward-image-picker'
import {
  createEmptyRewardDraft,
  getRewardDraftErrors,
  toCreateRewardRequest,
} from '../../-lib/reward-draft'

export const useCreateRewardPage = () => {
  const queryClient = useQueryClient()

  const [draft, setDraft] = useState(createEmptyRewardDraft)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const submissionLockRef = useRef(false)

  const createMutation = useCreateRewardRewardsPost({
    mutation: {
      retry: false,
    },
  })

  const imagePicker = useRewardImagePicker()

  const handleDraftChange = (nextDraft: RewardDraft) => {
    setDraft(nextDraft)
    if (createMutation.isError) createMutation.reset()
  }

  const submitReward = async () => {
    if (submissionLockRef.current || createMutation.isPending) return

    const nextErrors = getRewardDraftErrors(draft)
    if (Object.keys(nextErrors).length) return

    submissionLockRef.current = true
    try {
      await createMutation.mutateAsync({ body: toCreateRewardRequest(draft) })
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: getAllRewardsRewardsGetQueryKey() }),
        queryClient.invalidateQueries({ queryKey: [{ url: '/shop' }] }),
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
    void submitReward()
  }

  const handleRetry = () => {
    if (createMutation.isPending) return
    createMutation.reset()
    void submitReward()
  }

  const handleCreateAnother = () => {
    createMutation.reset()
    setDraft(createEmptyRewardDraft())
    setIsSubmitted(false)
    imagePicker.functions.handleRemove()
  }

  const errors = isSubmitted ? getRewardDraftErrors(draft) : {}
  const createdReward = createMutation.data?.reward ?? null

  return {
    state: {
      draft,
      errors,
      isSubmitted,
      createdReward,
    },
    mutations: {
      create: createMutation,
    },
    functions: {
      handleDraftChange,
      handleSubmit,
      handleRetry,
      handleCreateAnother,
    },
    features: {
      imagePicker,
    },
  }
}
