import * as v from 'valibot'

import type { RewardProgressResponse } from '#/api/types'

import { readExpiringStorage, removeStorageItem, writeExpiringStorage } from '#/lib/local-storage'
import { GOAL_PROGRESS_STORAGE_KEY, STORAGE_YEAR_TTL_IN_MS } from '#/routes/-constants'

const GoalProgressSnapshotSchema = v.object({
  goalId: v.number(),
  price: v.pipe(v.number(), v.minValue(0)),
  balance: v.number(),
  progress: v.pipe(v.number(), v.minValue(0), v.maxValue(100)),
})

export type GoalProgressSnapshot = v.InferOutput<typeof GoalProgressSnapshotSchema>

export const getGoalProgressSnapshot = (data: RewardProgressResponse | undefined) => {
  if (!data?.current_goal) return null

  const snapshot = {
    goalId: data.current_goal.id,
    price: data.current_goal.price,
    balance: data.balance,
    progress: Math.max(0, Math.min(100, data.progress_percent ?? 0)),
  }

  if (!Object.values(snapshot).every(Number.isFinite)) return null
  return snapshot
}

export const getSavedGoalProgressSnapshot = () => {
  return readExpiringStorage(GOAL_PROGRESS_STORAGE_KEY, GoalProgressSnapshotSchema)
}

export const getGoalProgressOrigin = (
  previous: GoalProgressSnapshot | null,
  snapshot: GoalProgressSnapshot | null,
) => {
  if (!previous || !snapshot) return null
  if (previous.goalId !== snapshot.goalId || previous.price !== snapshot.price) return null
  if (previous.balance >= snapshot.balance || previous.progress >= snapshot.progress) return null
  return previous.progress
}

export const saveGoalProgressSnapshot = (snapshot: GoalProgressSnapshot | null) => {
  if (!snapshot) {
    removeStorageItem(GOAL_PROGRESS_STORAGE_KEY)
    return
  }

  writeExpiringStorage(GOAL_PROGRESS_STORAGE_KEY, snapshot, STORAGE_YEAR_TTL_IN_MS)
}
