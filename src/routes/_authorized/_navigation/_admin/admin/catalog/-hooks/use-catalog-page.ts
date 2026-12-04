import { useState } from 'react'

import { useGetAllRewardsRewardsGet } from '#/api/hooks/useGetAllRewardsRewardsGet'
import type { CourseCategoryKey, RewardTypeKey } from '#/api/types'

import { ALL_FILTER } from '../-constants'
import { getRewardRequestError } from '../-lib'

export const useCatalogPage = () => {
  const [searchQuery, setSearchQuery] = useState('')
  const [category, setCategory] = useState<CourseCategoryKey | typeof ALL_FILTER>(ALL_FILTER)
  const [type, setType] = useState<RewardTypeKey | typeof ALL_FILTER>(ALL_FILTER)

  const rewardsQuery = useGetAllRewardsRewardsGet(getRewardsRequest(category), {
    query: { throwOnError: true, retry: false },
  })

  const handleSearchChange = (value: string) => {
    setSearchQuery(value)
  }

  const handleClearSearch = () => {
    setSearchQuery('')
  }

  const handleCategoryChange = (nextCategory: CourseCategoryKey | typeof ALL_FILTER) => {
    setCategory(nextCategory)
  }

  const handleTypeChange = (nextType: RewardTypeKey | typeof ALL_FILTER) => {
    setType(nextType)
  }

  const handleResetFilters = () => {
    setSearchQuery('')
    setCategory(ALL_FILTER)
    setType(ALL_FILTER)
  }

  const handleRetry = () => {
    void rewardsQuery.refetch()
  }

  const normalizedSearch = searchQuery.trim().toLowerCase()
  const rewards = (rewardsQuery.data ?? []).filter((reward) => {
    if (type !== ALL_FILTER && reward.type !== type) return false
    if (!normalizedSearch) return true

    return (
      reward.name.toLowerCase().includes(normalizedSearch) ||
      (reward.description ?? '').toLowerCase().includes(normalizedSearch)
    )
  })

  const hasFilters = category !== ALL_FILTER || type !== ALL_FILTER || !!normalizedSearch
  const errorMessage = rewardsQuery.isError
    ? getRewardRequestError(rewardsQuery.error, 'admin.catalog.error.load')
    : null

  return {
    state: {
      searchQuery,
      category,
      type,
      rewards,
      hasFilters,
      isPending: rewardsQuery.isPending,
      isError: rewardsQuery.isError,
      isFetching: rewardsQuery.isFetching,
      errorMessage,
    },
    queries: {
      rewards: rewardsQuery,
    },
    functions: {
      handleSearchChange,
      handleClearSearch,
      handleCategoryChange,
      handleTypeChange,
      handleResetFilters,
      handleRetry,
    },
  }
}

const getRewardsRequest = (category: CourseCategoryKey | typeof ALL_FILTER) => {
  if (category === ALL_FILTER) return {}
  return { query: { course_category: category } }
}
