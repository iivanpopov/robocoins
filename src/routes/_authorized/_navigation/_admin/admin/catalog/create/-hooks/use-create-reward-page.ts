import { useQueryClient } from '@tanstack/react-query'
import { useState, type SyntheticEvent } from 'react'

import { useCreateRewardRewardsPost } from '#/api/hooks/useCreateRewardRewardsPost'
import { getAllRewardsRewardsGetQueryKey } from '#/api/hooks/useGetAllRewardsRewardsGet'

import { useRewardImagePicker } from '../../-hooks/use-reward-image-picker'
import type { RewardDraft } from '../../-lib/reward-draft'
import {
  createEmptyRewardDraft,
  getRewardDraftErrors,
  toCreateRewardRequest,
} from '../../-lib/reward-draft'

export const useCreateRewardPage = () => {
  const queryClient = useQueryClient()

  const [draft, setDraft] = useState(createEmptyRewardDraft)
  const [isSubmitted, setIsSubmitted] = useState(false)

  const createMutation = useCreateRewardRewardsPost({
    mutation: {
      retry: false,
      onSuccess: async () => {
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: getAllRewardsRewardsGetQueryKey() }),
          queryClient.invalidateQueries({ queryKey: [{ url: '/shop' }] }),
        ])
      },
    },
  })

  const imagePicker = useRewardImagePicker()

  const handleDraftChange = (nextDraft: RewardDraft) => {
    setDraft(nextDraft)
    if (createMutation.isError) createMutation.reset()
  }

  const submitReward = () => {
    if (createMutation.isPending) return

    const nextErrors = getRewardDraftErrors(draft)
    if (Object.keys(nextErrors).length) return

    createMutation.mutate({ body: toCreateRewardRequest(draft) })
  }

  const handleSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsSubmitted(true)
    submitReward()
  }

  const handleRetry = () => {
    if (createMutation.isPending) return
    createMutation.reset()
    submitReward()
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
