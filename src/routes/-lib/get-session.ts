import type { QueryClient } from '@tanstack/react-query'

import { getCurrentUserAuthMeGet } from '#/api/clients/getCurrentUserAuthMeGet'

import { isSessionError } from './request-error'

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
    if (isSessionError(error)) return null
    throw error
  }
}
