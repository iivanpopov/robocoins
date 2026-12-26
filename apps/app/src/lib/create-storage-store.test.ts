import * as v from "valibot"
import { afterEach, beforeEach, expect, it, vi } from "vite-plus/test"

import { createStorageStore } from "./create-storage-store"

const STORAGE_KEY = "test-counter"

const CounterSchema = v.object({
  count: v.pipe(v.number(), v.minValue(0)),
})

const FALLBACK = { count: 0 }

beforeEach(() => {
  localStorage.clear()
})

afterEach(() => {
  localStorage.clear()
})

it("Should return fallback when storage is empty, malformed JSON, or invalid against schema", () => {
  const store = createStorageStore({
    key: STORAGE_KEY,
    schema: CounterSchema,
    fallback: FALLBACK,
  })

  expect(store.get()).toBe(FALLBACK)

  const invalidEntries = ["{broken", JSON.stringify({ count: -1 }), JSON.stringify({ wrong: true })]

  invalidEntries.forEach((raw) => {
    localStorage.setItem(STORAGE_KEY, raw)
    store.resetCache()
    expect(store.get()).toBe(FALLBACK)
  })
})

it("Should cache snapshot reference until stored value changes or resetCache is called", () => {
  const store = createStorageStore({
    key: STORAGE_KEY,
    schema: CounterSchema,
    fallback: FALLBACK,
  })

  localStorage.setItem(STORAGE_KEY, JSON.stringify({ count: 3 }))

  const first = store.get()
  const second = store.get()

  expect(first).toStrictEqual({ count: 3 })
  expect(second).toBe(first)

  store.resetCache()
  const afterReset = store.get()

  expect(afterReset).toStrictEqual({ count: 3 })
  expect(afterReset).not.toBe(first)
})

it("Should persist valid direct and functional updates and notify subscribers", () => {
  const store = createStorageStore({
    key: STORAGE_KEY,
    schema: CounterSchema,
    fallback: FALLBACK,
  })
  const listener = vi.fn<() => void>()
  const unsubscribe = store.subscribe(listener)

  expect(store.set({ count: 2 })).toBe(true)
  expect(store.get()).toStrictEqual({ count: 2 })
  expect(localStorage.getItem(STORAGE_KEY)).toBe(JSON.stringify({ count: 2 }))
  expect(listener).toHaveBeenCalledOnce()

  expect(store.set((prev) => ({ count: prev.count + 3 }))).toBe(true)
  expect(store.get()).toStrictEqual({ count: 5 })
  expect(localStorage.getItem(STORAGE_KEY)).toBe(JSON.stringify({ count: 5 }))
  expect(listener).toHaveBeenCalledTimes(2)

  unsubscribe()
})

it("Should reject invalid updates without mutating state or notifying subscribers", () => {
  const store = createStorageStore({
    key: STORAGE_KEY,
    schema: CounterSchema,
    fallback: FALLBACK,
  })
  store.set({ count: 4 })

  const listener = vi.fn<() => void>()
  const unsubscribe = store.subscribe(listener)

  expect(store.set({ count: -5 })).toBe(false)
  expect(store.get()).toStrictEqual({ count: 4 })
  expect(localStorage.getItem(STORAGE_KEY)).toBe(JSON.stringify({ count: 4 }))
  expect(listener).not.toHaveBeenCalled()

  unsubscribe()
})

it("Should stop notifying subscriber after unsubscribe", () => {
  const store = createStorageStore({
    key: STORAGE_KEY,
    schema: CounterSchema,
    fallback: FALLBACK,
  })
  const listener = vi.fn<() => void>()
  const unsubscribe = store.subscribe(listener)

  unsubscribe()
  expect(store.set({ count: 6 })).toBe(true)
  expect(listener).not.toHaveBeenCalled()
})

it("Should sync snapshot and notify subscribers on matching or clear storage events and ignore unrelated keys", () => {
  const store = createStorageStore({
    key: STORAGE_KEY,
    schema: CounterSchema,
    fallback: FALLBACK,
  })
  const listener = vi.fn<() => void>()
  const unsubscribe = store.subscribe(listener)

  window.dispatchEvent(new StorageEvent("storage", { key: "other-key" }))
  expect(listener).not.toHaveBeenCalled()

  localStorage.setItem(STORAGE_KEY, JSON.stringify({ count: 9 }))
  window.dispatchEvent(new StorageEvent("storage", { key: STORAGE_KEY }))
  expect(listener).toHaveBeenCalledOnce()
  expect(store.get()).toStrictEqual({ count: 9 })

  localStorage.clear()
  window.dispatchEvent(new StorageEvent("storage", { key: null }))
  expect(listener).toHaveBeenCalledTimes(2)
  expect(store.get()).toBe(FALLBACK)

  unsubscribe()
  window.dispatchEvent(new StorageEvent("storage", { key: STORAGE_KEY }))
  expect(listener).toHaveBeenCalledTimes(2)
})

it("Should handle storage read and write errors gracefully", () => {
  const store = createStorageStore({
    key: STORAGE_KEY,
    schema: CounterSchema,
    fallback: FALLBACK,
  })
  const listener = vi.fn<() => void>()
  const unsubscribe = store.subscribe(listener)

  const originalLocalStorage = Object.getOwnPropertyDescriptor(window, "localStorage")
  Object.defineProperty(window, "localStorage", {
    value: {
      getItem: () => {
        throw new Error("storage blocked")
      },
      setItem: () => {
        throw new Error("quota exceeded")
      },
    },
    configurable: true,
  })

  try {
    expect(store.get()).toBe(FALLBACK)
    expect(store.set({ count: 2 })).toBe(false)
    expect(listener).not.toHaveBeenCalled()
  } finally {
    if (originalLocalStorage) {
      Object.defineProperty(window, "localStorage", originalLocalStorage)
    }
  }

  unsubscribe()
})
