import * as v from "valibot"
import { afterEach, beforeEach, expect, it, vi } from "vite-plus/test"

import { readExpiringStorage, writeExpiringStorage } from "./local-storage"

const EntrySchema = v.object({
  id: v.number(),
  name: v.string(),
})

beforeEach(() => {
  localStorage.clear()
  vi.useFakeTimers()
  vi.setSystemTime(new Date("2026-01-15T12:00:00Z"))
})

afterEach(() => {
  vi.useRealTimers()
  localStorage.clear()
})

it("Should write and read validated value before TTL expires", () => {
  writeExpiringStorage("profile", { id: 1, name: "Robo" }, 10_000)

  vi.advanceTimersByTime(9_999)

  expect(readExpiringStorage("profile", EntrySchema)).toStrictEqual({ id: 1, name: "Robo" })
})

it("Should return null and remove item when TTL has expired", () => {
  writeExpiringStorage("profile", { id: 1, name: "Robo" }, 10_000)

  vi.advanceTimersByTime(10_000)

  expect(readExpiringStorage("profile", EntrySchema)).toBeNull()
  expect(localStorage.getItem("profile")).toBeNull()
})

it("Should return null when key is missing, JSON is invalid, or value fails schema", () => {
  expect(readExpiringStorage("missing", EntrySchema)).toBeNull()

  localStorage.setItem("broken", "{not-json")
  expect(readExpiringStorage("broken", EntrySchema)).toBeNull()

  localStorage.setItem("no-expiry", JSON.stringify({ value: { id: 1, name: "Robo" } }))
  expect(readExpiringStorage("no-expiry", EntrySchema)).toBeNull()

  writeExpiringStorage("wrong-shape", { id: "bad" }, 10_000)
  expect(readExpiringStorage("wrong-shape", EntrySchema)).toBeNull()
})

it("Should read raw value without schema before TTL expires and remove expired entry", () => {
  expect(readExpiringStorage("missing-raw")).toBeNull()

  localStorage.setItem("broken-raw", "{not-json")
  expect(readExpiringStorage("broken-raw")).toBeNull()

  writeExpiringStorage("flag", true, 10_000)

  expect(readExpiringStorage("flag")).toBe(true)

  vi.advanceTimersByTime(10_000)

  expect(readExpiringStorage("flag")).toBeNull()
  expect(localStorage.getItem("flag")).toBeNull()
})
