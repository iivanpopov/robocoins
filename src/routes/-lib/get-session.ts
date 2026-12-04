import type { QueryClient } from '@tanstack/react-query'

import { ResponseError } from '#/api/.kubb/client'
import { ValidationError } from '#/api/.kubb/standardSchema'
import { getCurrentUserAuthMeGet } from '#/api/clients/getCurrentUserAuthMeGet'

export const SESSION_QUERY_KEY = ['session'] as const

export const querySession = (queryClient: QueryClient) => {
  return queryClient.query({
    queryKey: SESSION_QUERY_KEY,
    queryFn: getSession,
    retry: false,
  })
}

export const getSession = async () => {
  try {
    const result = await getCurrentUserAuthMeGet({
      options: { cache: 'no-store' },
    })
    return result.data
  } catch (error) {
    if ((ResponseError.is(error) || error instanceof ValidationError) && error.status === 401)
      return null
    throw error
  }
}
