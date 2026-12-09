import { useNavigate, useParams } from '@tanstack/react-router'
import { useState } from 'react'

import { useGetShopRewardShopRewardIdGet } from '#/api/hooks/useGetShopRewardShopRewardIdGet'
import { useDisclosure } from '#/hooks/use-disclosure'

import type { RewardActionNotice } from '../../-lib/reward-draft'

export const useRewardDetailPage = () => {
  const navigate = useNavigate()
  const params = useParams({
    from: '/_authorized/_navigation/_admin/admin/catalog/$rewardId/',
  })

  const hideDialog = useDisclosure()
  const showDialog = useDisclosure()
  const deleteDialog = useDisclosure()
  const [notice, setNotice] = useState<RewardActionNotice | null>(null)

  const rewardQuery = useGetShopRewardShopRewardIdGet(
    { path: { reward_id: params.rewardId } },
    { query: { throwOnError: true, retry: false } },
  )

  const handleHideOpenChange = (isOpen: boolean) => {
    hideDialog.toggle(isOpen)
  }

  const handleShowOpenChange = (isOpen: boolean) => {
    showDialog.toggle(isOpen)
  }

  const handleDeleteOpenChange = (isOpen: boolean) => {
    deleteDialog.toggle(isOpen)
  }

  const handleOpenHide = () => {
    setNotice(null)
    hideDialog.open()
  }

  const handleOpenShow = () => {
    setNotice(null)
    showDialog.open()
  }

  const handleOpenDelete = () => {
    setNotice(null)
    deleteDialog.open()
  }

  const handleConfirmHide = () => {
    hideDialog.close()
    setNotice('hide')
  }

  const handleConfirmShow = () => {
    showDialog.close()
    setNotice('show')
  }

  const handleConfirmDelete = () => {
    deleteDialog.close()
    setNotice('delete')
  }

  const handleDismissNotice = () => {
    setNotice(null)
  }

  const handleRetry = () => {
    void rewardQuery.refetch()
  }

  const handleBack = () => {
    void navigate({ to: '/admin/catalog' })
  }

  const handleEdit = () => {
    void navigate({
      to: '/admin/catalog/$rewardId/edit',
      params: { rewardId: params.rewardId },
    })
  }

  return {
    state: {
      rewardId: params.rewardId,
      reward: rewardQuery.data ?? null,
      isPending: rewardQuery.isPending,
      isError: rewardQuery.isError,
      isFetching: rewardQuery.isFetching,
      isHideOpen: hideDialog.isOpen,
      isShowOpen: showDialog.isOpen,
      isDeleteOpen: deleteDialog.isOpen,
      notice,
    },
    queries: {
      reward: rewardQuery,
    },
    functions: {
      handleHideOpenChange,
      handleShowOpenChange,
      handleDeleteOpenChange,
      handleOpenHide,
      handleOpenShow,
      handleOpenDelete,
      handleConfirmHide,
      handleConfirmShow,
      handleConfirmDelete,
      handleDismissNotice,
      handleRetry,
      handleBack,
      handleEdit,
    },
  }
}
