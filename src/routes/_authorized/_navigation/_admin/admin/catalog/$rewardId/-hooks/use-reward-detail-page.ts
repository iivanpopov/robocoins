import { useNavigate, useParams } from '@tanstack/react-router'
import { useState } from 'react'

import { useGetShopRewardShopRewardIdGet } from '#/api/hooks/useGetShopRewardShopRewardIdGet'

import type { RewardActionNotice } from '../../-types'
import { getRewardRequestErrorKey } from '../../-utils'

export const useRewardDetailPage = () => {
  const navigate = useNavigate()
  const params = useParams({
    from: '/_authorized/_navigation/_admin/admin/catalog/$rewardId/',
  })

  const [isHideOpen, setIsHideOpen] = useState(false)
  const [isShowOpen, setIsShowOpen] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [notice, setNotice] = useState<RewardActionNotice | null>(null)

  const rewardQuery = useGetShopRewardShopRewardIdGet(
    { path: { reward_id: params.rewardId } },
    { query: { throwOnError: true, retry: false } },
  )

  const handleHideOpenChange = (isOpen: boolean) => {
    setIsHideOpen(isOpen)
  }

  const handleShowOpenChange = (isOpen: boolean) => {
    setIsShowOpen(isOpen)
  }

  const handleDeleteOpenChange = (isOpen: boolean) => {
    setIsDeleteOpen(isOpen)
  }

  const handleOpenHide = () => {
    setNotice(null)
    setIsHideOpen(true)
  }

  const handleOpenShow = () => {
    setNotice(null)
    setIsShowOpen(true)
  }

  const handleOpenDelete = () => {
    setNotice(null)
    setIsDeleteOpen(true)
  }

  const handleConfirmHide = () => {
    setIsHideOpen(false)
    setNotice('hide')
  }

  const handleConfirmShow = () => {
    setIsShowOpen(false)
    setNotice('show')
  }

  const handleConfirmDelete = () => {
    setIsDeleteOpen(false)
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

  const errorKey = rewardQuery.isError
    ? getRewardRequestErrorKey(rewardQuery.error, 'admin.catalog.error.load')
    : null

  return {
    state: {
      rewardId: params.rewardId,
      reward: rewardQuery.data ?? null,
      isPending: rewardQuery.isPending,
      isError: rewardQuery.isError,
      isFetching: rewardQuery.isFetching,
      errorKey,
      isHideOpen,
      isShowOpen,
      isDeleteOpen,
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
