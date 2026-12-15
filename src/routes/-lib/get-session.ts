import type { QueryClient } from '@tanstack/react-query'

import { setUser } from '@sentry/react'

import { getCurrentUserAuthMeGet } from '#/api/clients/getCurrentUserAuthMeGet'

import { isSessionError } from './request-error'

export const SESSION_QUERY_KEY = ['session'] as const

export const querySession = async (queryClient: QueryClient) => {
  const user = await queryClient.query({
    queryKey: SESSION_QUERY_KEY,
    queryFn: ({ signal }) => getSession(signal),
    retry: false,
  })
  setUser(user ? { id: String(user.user_id), role: user.role } : null)
  return user
}

export const getSession = async (signal?: AbortSignal) => {
  try {
    const result = await getCurrentUserAuthMeGet({
      signal,
      options: { cache: 'no-store' },
    })
    return result.data
  } catch (error) {
    if (isSessionError(error)) return null
    throw error
  }
}
