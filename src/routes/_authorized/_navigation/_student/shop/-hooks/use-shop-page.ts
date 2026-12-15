import type { FocusEvent, MouseEvent } from 'react'

import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useRouter } from '@tanstack/react-router'
import {
  useCallback,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'

import type { RewardResponse } from '#/api/types/RewardResponse'
import type { StudentProfileResponse } from '#/api/types/StudentProfileResponse'

import { useChangeGoalStudentStudentIdChangeGoalPatch } from '#/api/hooks/useChangeGoalStudentStudentIdChangeGoalPatch'
import { getCurrentUserAuthMeGetQueryKey } from '#/api/hooks/useGetCurrentUserAuthMeGet'
import { useGetShopRewardsShopGet } from '#/api/hooks/useGetShopRewardsShopGet'
import { getStudentByIdStudentStudentIdGetQueryKey } from '#/api/hooks/useGetStudentByIdStudentStudentIdGet'
import {
  getStudentRewardProgressStudentStudentIdRewardProgressGetQueryKey,
  useGetStudentRewardProgressStudentStudentIdRewardProgressGet,
} from '#/api/hooks/useGetStudentRewardProgressStudentStudentIdRewardProgressGet'

import { Route } from '..'
import { getStarPositions } from '../-lib/star-positions'
import {
  getStudentRewardCategoriesQueryOptions,
  isRewardEligible,
} from '../../-lib/reward-eligibility'

import { useCamera } from './use-camera'
import { useDraggableMap } from './use-draggable-map'
import { useMapAnimation } from './use-map-animation'
import { useRewardSelection } from './use-reward-selection'

export const useShopPage = () => {
  const galaxy = Route.useLoaderData()
  const context = Route.useRouteContext()
  const search = Route.useSearch()
  const navigate = useNavigate()
  const router = useRouter()
  const queryClient = useQueryClient()

  const starsRef = useRef<(ReturnType<typeof getStarPositions>[number] & { glow: number })[]>([])
  const rewardBackRef = useRef<HTMLButtonElement>(null)
  const selectedStarRef = useRef<HTMLButtonElement | null>(null)
  const [view, setView] = useState<'galaxy' | 'list'>('galaxy')
  const [confirmedGoalId, setConfirmedGoalId] = useState<number | null>(null)

  const profile = context.user as StudentProfileResponse
  const rewardsQuery = useGetShopRewardsShopGet(
    {},
    {
      query: { throwOnError: true },
    },
  )
  const categoriesQuery = useQuery({
    ...getStudentRewardCategoriesQueryOptions(queryClient, profile),
    throwOnError: true,
  })
  const goalQuery = useGetStudentRewardProgressStudentStudentIdRewardProgressGet({
    path: { student_id: profile.id },
  })
  const goalMutation = useChangeGoalStudentStudentIdChangeGoalPatch({
    mutation: {
      retry: false,
    },
  })

  const map = useMapAnimation(starsRef)
  const camera = useCamera(map.cameraRef, map.handleInvalidate)
  const rewardSelection = useRewardSelection(camera.handleAnimate)
  const draggableMap = useDraggableMap(
    map.offsetRef,
    map.boundsRef,
    map.handleInvalidate,
    rewardSelection.handleIsBlocked,
  )

  const rewards = useMemo(
    () =>
      (rewardsQuery.data ?? []).filter((reward) => isRewardEligible(reward, categoriesQuery.data)),
    [rewardsQuery.data, categoriesQuery.data],
  )
  const starPositions = useMemo(() => {
    const maximumPrice = rewards.reduce((maximum, reward) => Math.max(maximum, reward.price), 1)
    return getStarPositions(rewards, galaxy.seed).map((star) => ({
      ...star,
      glow: Math.max(0, star.reward.price) / maximumPrice,
    }))
  }, [rewards, galaxy.seed])

  const handleInvalidateMap = useEffectEvent(() => {
    map.handleInvalidate()
  })

  useLayoutEffect(() => {
    starsRef.current = starPositions
    handleInvalidateMap()
  }, [starPositions])

  useEffect(() => {
    if (rewardSelection.selection.phase === 'open')
      rewardBackRef.current?.focus({ preventScroll: true })
    if (rewardSelection.selection.phase === 'idle' && selectedStarRef.current) {
      selectedStarRef.current.focus({ preventScroll: true })
      selectedStarRef.current = null
    }
  }, [rewardSelection.selection.phase])

  const handleOpenReward = (star: (typeof starPositions)[number], event: MouseEvent) => {
    if (rewardSelection.handleIsBlocked()) return
    if (event.detail !== 0 && !draggableMap.handleCanSelect()) return
    draggableMap.handleStop()
    goalMutation.reset()
    setConfirmedGoalId(null)
    selectedStarRef.current = map.starElementsRef.current.get(star.reward.id) ?? null
    rewardSelection.handleOpen(star.reward, map.handleGetPosition(star))
  }

  const handleOpenListReward = (reward: RewardResponse, event: MouseEvent<HTMLButtonElement>) => {
    if (rewardSelection.handleIsBlocked()) return
    draggableMap.handleStop()
    goalMutation.reset()
    setConfirmedGoalId(null)
    selectedStarRef.current = event.currentTarget
    rewardSelection.handleOpenDirect(reward)
  }

  const handleShowGalaxy = () => {
    if (rewardSelection.handleIsBlocked()) return
    draggableMap.handleStop()
    setView('galaxy')
    map.handleInvalidate()
  }

  const handleShowList = () => {
    if (rewardSelection.handleIsBlocked()) return
    draggableMap.handleStop()
    setView('list')
  }

  const handleFocusStar = (
    star: (typeof starPositions)[number],
    event: FocusEvent<HTMLButtonElement>,
  ) => {
    if (rewardSelection.handleIsBlocked() || selectedStarRef.current) return
    if (!event.currentTarget.matches(':focus-visible')) return
    draggableMap.handleStop()
    map.handleFocusStar(star)
  }

  const handleChangeGoal = async () => {
    const reward = rewardSelection.selection.reward
    if (
      !reward ||
      goalMutation.isPending ||
      !goalQuery.isSuccess ||
      !categoriesQuery.isSuccess ||
      !rewardsQuery.isSuccess
    )
      return
    if (reward.id === currentGoalId) {
      setConfirmedGoalId(reward.id)
      return
    }
    setConfirmedGoalId(null)
    if (goalMutation.isError) goalMutation.reset()
    try {
      await goalMutation.mutateAsync({
        path: { student_id: profile.id },
        body: { new_goal_reward_id: reward.id },
      })
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: getStudentRewardProgressStudentStudentIdRewardProgressGetQueryKey({
            path: { student_id: profile.id },
          }),
        }),
        queryClient.invalidateQueries({
          queryKey: getStudentByIdStudentStudentIdGetQueryKey({
            path: { student_id: profile.id },
          }),
        }),
        queryClient.invalidateQueries({ queryKey: getCurrentUserAuthMeGetQueryKey() }),
        queryClient.invalidateQueries({ queryKey: ['session'] }),
      ])
      await router.invalidate()
      if (search.from === 'goal') {
        void navigate({ to: '/', viewTransition: { types: ['slide-backward'] } })
      }
    } catch {
      return
    }
  }

  const handleRetryCatalog = () => {
    void rewardsQuery.refetch()
    void categoriesQuery.refetch()
  }

  const handleRetryGoal = () => {
    if (goalQuery.isError) {
      void goalQuery.refetch()
      return
    }
    void handleChangeGoal()
  }

  const selectedReward = rewardSelection.selection.reward
  const currentGoalId = goalQuery.data?.current_goal?.id ?? null
  const isCurrentGoal = !!(selectedReward && selectedReward.id === currentGoalId)
  const isGoalBusy =
    goalMutation.isPending ||
    goalQuery.isFetching ||
    !goalQuery.isSuccess ||
    !categoriesQuery.isSuccess ||
    !rewardsQuery.isSuccess
  const goalAction = goalQuery.isPending
    ? 'loading'
    : goalMutation.isPending
      ? 'saving'
      : isCurrentGoal
        ? 'current'
        : 'select'

  const setRewardBack = useCallback((node: HTMLButtonElement | null) => {
    rewardBackRef.current = node
  }, [])

  return {
    refs: {
      map: map.setMap,
      background: map.setBackground,
      starElement: map.setStarElement,
      rewardBack: setRewardBack,
    },
    state: {
      isListView: view === 'list',
      rewards,
      isCatalogPending: rewardsQuery.isPending || categoriesQuery.isPending,
      isCatalogError: rewardsQuery.isError || categoriesQuery.isError,
      isCatalogFetching: rewardsQuery.isFetching || categoriesQuery.isFetching,
      stars: starPositions,
      selectedReward,
      rewardDescription: selectedReward?.description?.trim(),
      isRewardActive: rewardSelection.selection.phase !== 'idle',
      balance: profile.balance,
      isRewardVisible:
        rewardSelection.selection.phase === 'open' || rewardSelection.selection.phase === 'closing',
      isRewardOpen: rewardSelection.selection.phase === 'open',
      isClosingReward: rewardSelection.selection.phase === 'closing',
      isCurrentGoal,
      isGoalBusy,
      isGoalSaving: goalMutation.isPending,
      goalAction,
      isGoalError: goalMutation.isError || goalQuery.isError,
      isGoalSuccess:
        goalMutation.isSuccess || !!(selectedReward && confirmedGoalId === selectedReward.id),
    },
    functions: {
      handlePointerDown: draggableMap.handlePointerDown,
      handlePointerMove: draggableMap.handlePointerMove,
      handlePointerUp: draggableMap.handlePointerUp,
      handlePointerCancel: draggableMap.handlePointerCancel,
      handlePointerLeave: draggableMap.handlePointerLeave,
      handleLostPointerCapture: draggableMap.handleLostPointerCapture,
      handleWheel: draggableMap.handleWheel,
      handleOpenReward,
      handleOpenListReward,
      handleShowGalaxy,
      handleShowList,
      handleFocusStar,
      handleChangeGoal,
      handleRetryCatalog,
      handleRetryGoal,
      handleCloseReward: rewardSelection.handleClose,
      handleRewardAnimationEnd: rewardSelection.handleRewardAnimationEnd,
    },
  }
}
