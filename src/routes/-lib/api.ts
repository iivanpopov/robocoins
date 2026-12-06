import { client, defaultTransport, ResponseError } from '#/api/.kubb/client'

const requestIds = new WeakMap<object, string>()
const requestIdHeader = 'X-Request-ID'
const REQUEST_TIMEOUT_MS = 60_000

export class ConnectionError extends Error {}

export const getRequestId = (error: unknown) => {
  if (ResponseError.is(error)) {
    const requestId = error.headers.get(requestIdHeader)
    if (requestId) return requestId
    if (
      error.data &&
      typeof error.data === 'object' &&
      'request_id' in error.data &&
      typeof error.data.request_id === 'string'
    )
      return error.data.request_id
  }
  if (error instanceof Error && error.cause instanceof Response) {
    return error.cause.headers.get(requestIdHeader)
  }
  if (error instanceof Error) return requestIds.get(error)
}

export const initApi = () => {
  client.setConfig({
    baseURL: import.meta.env.DEV ? '/api' : import.meta.env.VITE_API_URL,
    credentials: 'include',
    transport: async (request) => {
      const timeoutSignal = AbortSignal.timeout(REQUEST_TIMEOUT_MS)
      const signal = request.signal
        ? AbortSignal.any([request.signal, timeoutSignal])
        : timeoutSignal

      try {
        return await defaultTransport({ ...request, signal })
      } catch (error) {
        if (request.signal?.aborted || !(error instanceof TypeError)) throw error
        throw new ConnectionError('Unable to connect to the API', { cause: error })
      }
    },
  })

  client.interceptors.request.use((request, config) => {
    const requestId = Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
      byte.toString(16).padStart(2, '0'),
    ).join('')
    if (config) requestIds.set(config, requestId)
    return { ...request, headers: { ...request.headers, [requestIdHeader]: requestId } }
  })

  client.interceptors.error.use((error, config) => {
    const requestId = config && requestIds.get(config)
    if (requestId) requestIds.set(error, requestId)
  })
}
