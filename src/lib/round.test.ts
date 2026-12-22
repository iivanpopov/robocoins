import { expect, it } from "vite-plus/test"

import { round } from "./round"

it("Should round numbers to nearest integer by default", () => {
  const cases = [
    { value: 1.4, expected: 1 },
    { value: 1.5, expected: 2 },
    { value: -1.6, expected: -2 },
  ]

  cases.forEach(({ value, expected }) => {
    expect(round(value)).toBe(expected)
  })
})

it("Should round numbers to specified decimal places", () => {
  const cases = [
    { value: 0.1 + 0.2, decimals: 1, expected: 0.3 },
    { value: 1.25, decimals: 1, expected: 1.3 },
    { value: 1.234, decimals: 2, expected: 1.23 },
    { value: -0.15, decimals: 1, expected: -0.1 },
  ]

  cases.forEach(({ value, decimals, expected }) => {
    expect(round(value, decimals)).toBe(expected)
  })
})
