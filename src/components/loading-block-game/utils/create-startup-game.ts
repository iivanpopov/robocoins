import type { QueryClient } from '@tanstack/react-query'
import type { AnyRouter } from '@tanstack/react-router'

import { SESSION_QUERY_KEY } from '#/routes/-lib'

const STARTUP_GAME_DELAY_MS = 3_000

type StartupPhase = 'waiting' | 'playing' | 'finished'

export const createStartupGame = (queryClient: QueryClient, router: AnyRouter) => {
  let phase: StartupPhase = 'waiting'
  let timer: number | undefined
  const listeners = new Set<() => void>()

  const getSnapshot = () => phase

  const subscribe = (listener: () => void) => {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  }

  const updatePhase = (nextPhase: StartupPhase) => {
    phase = nextPhase
    listeners.forEach((listener) => listener())
  }

  const clearTimer = () => {
    if (timer === undefined) return
    window.clearTimeout(timer)
    timer = undefined
  }

  const queryCache = queryClient.getQueryCache()
  const unsubscribeQuery = queryCache.subscribe((event) => {
    if (event.type !== 'updated') return
    const key = event.query.queryKey
    if (key.length !== SESSION_QUERY_KEY.length || key[0] !== SESSION_QUERY_KEY[0]) return

    const { fetchStatus } = event.query.state
    if (fetchStatus === 'fetching') {
      if (timer !== undefined) return
      if (event.action.type !== 'fetch' && event.action.type !== 'continue') return

      timer = window.setTimeout(() => {
        timer = undefined
        if (event.query.state.fetchStatus === 'fetching') updatePhase('playing')
      }, STARTUP_GAME_DELAY_MS)
      return
    }

    clearTimer()
    if (fetchStatus === 'idle') unsubscribeQuery()
  })

  const unsubscribeRouter = router.subscribe('onRendered', () => {
    clearTimer()
    unsubscribeQuery()
    unsubscribeRouter()
    updatePhase('finished')
  })

  return { getSnapshot, subscribe }
}
