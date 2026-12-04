import { useLayoutEffect, useSyncExternalStore } from 'react'

import {
  getStoredReducedMotion,
  getSystemReducedMotion,
  subscribeReducedMotion,
} from '#/lib/motion'

export const usePrefersReducedMotion = () => {
  const isReducedByUser = useSyncExternalStore(
    subscribeReducedMotion,
    getStoredReducedMotion,
    () => false,
  )
  const isReducedBySystem = useSyncExternalStore(
    subscribeReducedMotion,
    getSystemReducedMotion,
    () => false,
  )

  return {
    isReducedByUser,
    isReducedBySystem,
    isReduced: isReducedByUser || isReducedBySystem,
  }
}

export const useSyncReducedMotion = () => {
  const isReducedByUser = useSyncExternalStore(
    subscribeReducedMotion,
    getStoredReducedMotion,
    () => false,
  )

  useLayoutEffect(() => {
    document.documentElement.dataset.reducedMotion = String(isReducedByUser)
  }, [isReducedByUser])
}
