import { prefersReducedMotion } from "@robocoins/ui/motion"
import { useEffectEvent, useLayoutEffect, useRef, useState } from "react"

import type { RewardProgressResponse } from "#/api/types"

import type { GoalProgressSnapshot } from "../-lib/goal-progress"
import {
  getGoalProgressOrigin,
  getGoalProgressSnapshot,
  saveGoalProgressSnapshot,
} from "../-lib/goal-progress"

const ANIMATION_DURATION_IN_MS = 3000

interface UseGoalProgressValue {
  displayWidth: string
  currentProgress: number
  isAnimating: boolean
}

export const useGoalProgress = (
  data: RewardProgressResponse | undefined,
  savedSnapshot: GoalProgressSnapshot | null,
  isGoalResolved: boolean,
): UseGoalProgressValue => {
  const snapshot = getGoalProgressSnapshot(data)
  const key = JSON.stringify(snapshot)
  const currentProgress = snapshot?.progress ?? 0
  const origin = getGoalProgressOrigin(savedSnapshot, snapshot)

  const [display, setDisplay] = useState<{ key: string; progress: number }>(() => ({
    key,
    progress: origin ?? currentProgress,
  }))

  const [isAnimating, setIsAnimating] = useState(false)
  const animationKeyRef = useRef<string | null>(null)

  const handleSaveSnapshot = useEffectEvent(() => {
    saveGoalProgressSnapshot(snapshot)
  })

  useLayoutEffect(() => {
    if (isGoalResolved) {
      handleSaveSnapshot()
    }

    if (origin === null || origin >= currentProgress || prefersReducedMotion()) {
      queueMicrotask(() => setIsAnimating(false))
      return
    }

    const from = origin
    const target = currentProgress
    let startedAt: number | null = null
    let frame: number | null = null

    animationKeyRef.current = key

    const handleFrame = (now: number) => {
      startedAt ??= now
      const linear = Math.min(1, (now - startedAt) / ANIMATION_DURATION_IN_MS)
      const eased = 1 - (1 - linear) ** 3

      setIsAnimating(true)
      setDisplay({ key, progress: from + (target - from) * eased })
      frame = null

      if (linear < 1) {
        frame = requestAnimationFrame(handleFrame)
        return
      }

      setIsAnimating(false)
    }

    frame = requestAnimationFrame(handleFrame)

    return () => {
      if (frame !== null) cancelAnimationFrame(frame)
      if (animationKeyRef.current === key) animationKeyRef.current = null
    }
  }, [key, origin, currentProgress, isGoalResolved])

  const displayProgress = display.key === key ? display.progress : currentProgress

  return { displayWidth: `${displayProgress}%`, currentProgress, isAnimating }
}
