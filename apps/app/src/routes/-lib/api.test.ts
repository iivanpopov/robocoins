import { expect, it } from "vite-plus/test"

import { ResponseError } from "#/api/.kubb/client"

import { getRequestId } from "./api"

it("extracts X-Request-ID from ResponseError headers", () => {
  const response = new Response(null, {
    status: 500,
    headers: { "X-Request-ID": "req-header-123" },
  })
  const error = new ResponseError({
    data: null,
    status: 500,
    statusText: "Internal Server Error",
    headers: response.headers,
    request: new Request("https://robocoins.test/api"),
    response,
  })

  expect(getRequestId(error)).toBe("req-header-123")
})

it("falls back to data.request_id on ResponseError when header is missing", () => {
  const response = new Response(null, { status: 400 })
  const error = new ResponseError({
    data: { request_id: "req-body-456" },
    status: 400,
    statusText: "Bad Request",
    headers: response.headers,
    request: new Request("https://robocoins.test/api"),
    response,
  })

  expect(getRequestId(error)).toBe("req-body-456")
})

it("walks nested error.cause chains up to 3 levels to recover request_id", () => {
  const response = new Response(null, {
    status: 502,
    headers: { "X-Request-ID": "req-nested-789" },
  })
  const level1 = new Error("transport", { cause: response })
  const level2 = new Error("wrapper", { cause: level1 })
  const level3 = new Error("outer", { cause: level2 })

  expect(getRequestId(level3)).toBe("req-nested-789")
})

it("handles circular error.cause references and non-request errors safely", () => {
  const circular = new Error("loop")
  circular.cause = circular

  expect(getRequestId(circular)).toBeUndefined()
  expect(getRequestId(new Error("plain error"))).toBeUndefined()
  expect(getRequestId(null)).toBeUndefined()
})
