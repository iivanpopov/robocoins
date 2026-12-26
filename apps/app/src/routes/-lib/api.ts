import { client, defaultTransport, ResponseError } from "#/api/.kubb/client"

const requestIds = new WeakMap<object, string>()
const requestIdHeader = "X-Request-ID"
const REQUEST_TIMEOUT_MS = 60_000
const MAX_CAUSE_DEPTH = 3

export class ConnectionError extends Error {}

export const getRequestId = (error: unknown, depth = 0): string | undefined => {
  if (ResponseError.is(error)) {
    const headerRequestId = error.headers.get(requestIdHeader)
    if (headerRequestId) return headerRequestId
    if (
      error.data &&
      typeof error.data === "object" &&
      "request_id" in error.data &&
      typeof error.data.request_id === "string"
    ) {
      return error.data.request_id
    }
  }

  if (error instanceof Response) {
    return error.headers.get(requestIdHeader) ?? undefined
  }

  if (error instanceof Error) {
    const mapped = requestIds.get(error)
    if (mapped) return mapped
    if (depth < MAX_CAUSE_DEPTH && error.cause !== undefined) {
      return getRequestId(error.cause, depth + 1)
    }
  }

  return undefined
}

export const initApi = (onUnauthorized: () => void) => {
  client.setConfig({
    baseURL: import.meta.env.DEV ? "/api" : import.meta.env.VITE_API_URL,
    credentials: "include",
    transport: async (request) => {
      const timeoutSignal = AbortSignal.timeout(REQUEST_TIMEOUT_MS)
      const signal = request.signal
        ? AbortSignal.any([request.signal, timeoutSignal])
        : timeoutSignal

      try {
        return await defaultTransport({ ...request, signal })
      } catch (error) {
        if (request.signal?.aborted || !(error instanceof TypeError)) throw error
        throw new ConnectionError("Unable to connect to the API", { cause: error })
      }
    },
  })

  client.interceptors.request.use((request, config) => {
    const requestId = Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
      byte.toString(16).padStart(2, "0"),
    ).join("")
    if (config) requestIds.set(config, requestId)
    return { ...request, headers: { ...request.headers, [requestIdHeader]: requestId } }
  })

  client.interceptors.error.use((error, config) => {
    const requestId = config && requestIds.get(config)
    if (requestId) requestIds.set(error, requestId)
    if (ResponseError.is(error) && error.status === 401 && config?.url !== "/auth/me") {
      onUnauthorized()
    }
  })
}
