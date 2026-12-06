import { captureException } from '@sentry/react'
import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'

import { getHttpStatus, isAbortError, isConnectionError, isTimeoutError } from './request-error'

interface RequestMeta extends Record<string, unknown> {
  expectedErrorStatuses?: number[]
}

declare module '@tanstack/react-query' {
  interface Register {
    queryMeta: RequestMeta
    mutationMeta: RequestMeta
  }
}

export type RequestErrorSource = 'query' | 'mutation' | 'router'

export const isExpectedRequestError = (error: unknown, meta?: RequestMeta) => {
  if (isAbortError(error) || isConnectionError(error)) return true

  const status = getHttpStatus(error)
  if (status === 401) return true
  if (status === null || status < 400 || status >= 500) return false

  return meta?.expectedErrorStatuses?.includes(status) ?? false
}

export const reportRequestError = (
  error: unknown,
  source: RequestErrorSource,
  meta?: RequestMeta,
) => {
  if (isExpectedRequestError(error, meta)) return

  if (isTimeoutError(error)) {
    captureException(error, { level: 'warning', tags: { source, kind: 'timeout' } })
    return
  }

  captureException(error, { tags: { source } })
}

export const createQueryClient = () => {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60_000,
        gcTime: 30 * 60_000,
      },
    },
    queryCache: new QueryCache({
      onError: (error, query) => {
        reportRequestError(error, 'query', query.meta)
      },
    }),
    mutationCache: new MutationCache({
      onError: (error, _variables, _context, mutation) => {
        reportRequestError(error, 'mutation', mutation.meta)
      },
    }),
  })
}
