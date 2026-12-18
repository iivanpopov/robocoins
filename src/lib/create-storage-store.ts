import * as v from 'valibot'

export interface StorageStoreOptions<Value> {
  key: string
  schema: v.GenericSchema<unknown, Value>
  fallback: Value
}

export interface StorageStore<Value> {
  get: () => Value
  set: (next: Value | ((prev: Value) => Value)) => boolean
  subscribe: (listener: () => void) => () => void
  resetCache: () => void
}

export const createStorageStore = <Value>(
  options: StorageStoreOptions<Value>,
): StorageStore<Value> => {
  const listeners = new Set<() => void>()

  let cachedRaw: string | null | undefined
  let cachedSnapshot: Value = options.fallback
  let isStorageListenerAttached = false

  const readRaw = (): string | null => {
    if (typeof window === 'undefined') return null
    try {
      return window.localStorage.getItem(options.key)
    } catch {
      return null
    }
  }

  const parseRaw = (raw: string | null): Value => {
    if (!raw) return options.fallback
    try {
      const parsed: unknown = JSON.parse(raw)
      const result = v.safeParse(options.schema, parsed)
      return result.success ? result.output : options.fallback
    } catch {
      return options.fallback
    }
  }

  const notify = () => {
    listeners.forEach((listener) => listener())
  }

  const handleWindowStorage = (event: StorageEvent) => {
    if (event.key !== null && event.key !== options.key) return
    cachedRaw = undefined
    notify()
  }

  const get = (): Value => {
    const raw = readRaw()
    if (raw === cachedRaw) return cachedSnapshot
    cachedRaw = raw
    cachedSnapshot = parseRaw(raw)
    return cachedSnapshot
  }

  const set = (next: Value | ((prev: Value) => Value)): boolean => {
    const candidate = typeof next === 'function' ? (next as (prev: Value) => Value)(get()) : next
    const result = v.safeParse(options.schema, candidate)
    if (!result.success) return false

    const serialized = JSON.stringify(result.output)
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(options.key, serialized)
      } catch {
        return false
      }
    }

    cachedRaw = serialized
    cachedSnapshot = result.output
    notify()
    return true
  }

  const subscribe = (listener: () => void) => {
    if (typeof window !== 'undefined' && !isStorageListenerAttached) {
      window.addEventListener('storage', handleWindowStorage)
      isStorageListenerAttached = true
    }

    listeners.add(listener)

    return () => {
      listeners.delete(listener)
      if (!listeners.size && typeof window !== 'undefined' && isStorageListenerAttached) {
        window.removeEventListener('storage', handleWindowStorage)
        isStorageListenerAttached = false
      }
    }
  }

  const resetCache = () => {
    cachedRaw = undefined
    cachedSnapshot = options.fallback
  }

  return { get, set, subscribe, resetCache }
}
