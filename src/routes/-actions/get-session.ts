import type { QueryClient } from '@tanstack/react-query'

import { ResponseError } from '#/api/.kubb/client'
import { ValidationError } from '#/api/.kubb/standardSchema'
import { getCurrentUserAuthMeGet } from '#/api/clients/getCurrentUserAuthMeGet'

export const querySession = (queryClient: QueryClient) => {
  return queryClient.query({
    queryKey: ['session'],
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
