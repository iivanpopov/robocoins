import { QueryClient } from "@tanstack/react-query"
import { expect, it, vi } from "vite-plus/test"

import { invalidateQueries } from "./invalidate-queries"

it("Should invalidate each valid query key and skip falsy entries", async () => {
  const queryClient = new QueryClient()
  const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries").mockResolvedValue()

  await invalidateQueries(queryClient, [
    ["first"],
    false,
    null,
    undefined,
    [{ url: "/student/:student_id", params: { student_id: 1 } }],
  ])

  expect(invalidateSpy).toHaveBeenCalledTimes(2)
  expect(invalidateSpy).toHaveBeenNthCalledWith(1, { queryKey: ["first"] }, undefined)
  expect(invalidateSpy).toHaveBeenNthCalledWith(
    2,
    { queryKey: [{ url: "/student/:student_id", params: { student_id: 1 } }] },
    undefined,
  )
})

it("Should not call invalidateQueries when all query keys are falsy or list is empty", async () => {
  const queryClient = new QueryClient()
  const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries").mockResolvedValue()

  await invalidateQueries(queryClient, [])
  await invalidateQueries(queryClient, [false, null, undefined])

  expect(invalidateSpy).not.toHaveBeenCalled()
})

it("Should forward invalidate options to every queryClient.invalidateQueries call", async () => {
  const queryClient = new QueryClient()
  const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries").mockResolvedValue()
  const options = { throwOnError: true, cancelRefetch: false }

  await invalidateQueries(queryClient, [["first"], ["second"]], options)

  expect(invalidateSpy).toHaveBeenCalledTimes(2)
  expect(invalidateSpy).toHaveBeenNthCalledWith(1, { queryKey: ["first"] }, options)
  expect(invalidateSpy).toHaveBeenNthCalledWith(2, { queryKey: ["second"] }, options)
})

it("Should reject when queryClient.invalidateQueries rejects", async () => {
  const queryClient = new QueryClient()
  const error = new Error("refresh failed")
  vi.spyOn(queryClient, "invalidateQueries").mockRejectedValue(error)

  await expect(invalidateQueries(queryClient, [["first"]])).rejects.toThrow(error)
})
