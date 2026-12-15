import { useQueryClient } from '@tanstack/react-query'
import { useParams } from '@tanstack/react-router'
import { useState } from 'react'

import type { AchievementResponse } from '#/api/types'

import { useDeleteCoinEarningAchievementAchievementsAchievementIdDelete } from '#/api/hooks/useDeleteCoinEarningAchievementAchievementsAchievementIdDelete'
import {
  getAchievementsAchievementsGetQueryKey,
  useGetAchievementsAchievementsGet,
} from '#/api/hooks/useGetAchievementsAchievementsGet'
import { useDisclosure } from '#/hooks/use-disclosure'

export const useDeleteAchievementPage = () => {
  const params = useParams({
    from: '/_authorized/_navigation/_admin/admin/achievements/$achievementId/delete/',
  })

  const dialog = useDisclosure()
  const [deletedAchievement, setDeletedAchievement] = useState<AchievementResponse | null>(null)

  const queryClient = useQueryClient()

  const achievementsQuery = useGetAchievementsAchievementsGet({
    query: { throwOnError: true, retry: false },
  })

  const deleteMutation = useDeleteCoinEarningAchievementAchievementsAchievementIdDelete({
    mutation: {
      retry: false,
    },
  })

  const handleDialogOpenChange = (isOpen: boolean) => {
    dialog.toggle(isOpen)
  }

  const handleConfirmDelete = async () => {
    if (!achievement || deleteMutation.isPending) return

    setDeletedAchievement(achievement)
    dialog.close()
    try {
      await deleteMutation.mutateAsync({ path: { achievement_id: achievement.id } })
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: getAchievementsAchievementsGetQueryKey(),
        }),
        queryClient.invalidateQueries({
          queryKey: [{ url: '/student/:student_id/achievements' }],
        }),
      ])
    } catch {
      setDeletedAchievement(null)
    }
  }

  const handleRetry = () => {
    void achievementsQuery.refetch()
  }

  const achievement =
    achievementsQuery.data?.find((candidate) => candidate.id === params.achievementId) ?? null

  return {
    state: {
      achievementId: params.achievementId,
      achievement,
      deletedAchievement,
      isDialogOpen: dialog.isOpen,
      isPending: achievementsQuery.isPending,
      isError: achievementsQuery.isError,
      isFetching: achievementsQuery.isFetching,
      isNotFound: achievementsQuery.isSuccess && !achievement && !deleteMutation.isSuccess,
    },
    queries: { achievements: achievementsQuery },
    mutations: { delete: deleteMutation },
    functions: {
      handleDialogOpenChange,
      handleConfirmDelete,
      handleRetry,
    },
  }
}
