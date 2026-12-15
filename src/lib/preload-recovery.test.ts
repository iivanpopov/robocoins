import { beforeEach, expect, it, vi } from 'vite-plus/test'

import { initPreloadRecovery, shouldReloadOnPreloadError } from './preload-recovery'

beforeEach(() => {
  window.sessionStorage.clear()
})

it('allows the first reload for a URL and blocks repeated reloads within the 30s TTL', () => {
  const url = 'https://robocoins.app/shop'

  expect(shouldReloadOnPreloadError(url, 1_000)).toBe(true)
  expect(shouldReloadOnPreloadError(url, 10_000)).toBe(false)
  expect(shouldReloadOnPreloadError(url, 30_999)).toBe(false)
  expect(shouldReloadOnPreloadError(url, 31_000)).toBe(true)
})

it('allows reloading immediately when the URL changes', () => {
  expect(shouldReloadOnPreloadError('https://robocoins.app/shop', 1_000)).toBe(true)
  expect(shouldReloadOnPreloadError('https://robocoins.app/profile', 2_000)).toBe(true)
  expect(shouldReloadOnPreloadError('https://robocoins.app/shop', 3_000)).toBe(false)
})

it('prevents default and triggers reload once on vite:preloadError', () => {
  const onReload = vi.fn()
  const unregister = initPreloadRecovery(onReload)

  const firstEvent = new Event('vite:preloadError', { cancelable: true })
  window.dispatchEvent(firstEvent)
  expect(firstEvent.defaultPrevented).toBe(true)
  expect(onReload).toHaveBeenCalledTimes(1)

  const secondEvent = new Event('vite:preloadError', { cancelable: true })
  window.dispatchEvent(secondEvent)
  expect(secondEvent.defaultPrevented).toBe(false)
  expect(onReload).toHaveBeenCalledTimes(1)

  unregister()
})
