const PRELOAD_RELOAD_STORAGE_KEY = 'vite-preload-reload'
const PRELOAD_RELOAD_TTL_MS = 30_000

const readRecentReloads = (storage: Storage, now: number): Record<string, number> => {
  try {
    const raw = storage.getItem(PRELOAD_RELOAD_STORAGE_KEY)
    if (!raw) return {}
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed !== 'object' || !parsed) return {}
    return Object.fromEntries(
      Object.entries(parsed).filter(
        ([, timestamp]) =>
          typeof timestamp === 'number' &&
          timestamp <= now &&
          now - timestamp < PRELOAD_RELOAD_TTL_MS,
      ),
    )
  } catch {
    return {}
  }
}

export const shouldReloadOnPreloadError = (url: string, now = Date.now()): boolean => {
  try {
    const storage = window.sessionStorage
    const recent = readRecentReloads(storage, now)
    if (Object.hasOwn(recent, url)) return false
    storage.setItem(PRELOAD_RELOAD_STORAGE_KEY, JSON.stringify({ ...recent, [url]: now }))
  } catch {
    return false
  }

  return true
}

export const initPreloadRecovery = (
  onReload: () => void = () => window.location.reload(),
): (() => void) => {
  const handlePreloadError = (event: Event) => {
    if (!shouldReloadOnPreloadError(window.location.pathname)) return
    event.preventDefault()
    onReload()
  }

  window.addEventListener('vite:preloadError', handlePreloadError)
  return () => window.removeEventListener('vite:preloadError', handlePreloadError)
}
