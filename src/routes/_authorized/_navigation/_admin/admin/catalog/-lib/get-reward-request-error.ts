import { getHttpStatus } from '#/routes/-lib/request-error'

export const getRewardError = (error: unknown) => {
  const status = getHttpStatus(error)
  if (status === 403) return 'admin.catalog.error.forbidden' as const
  if (status === 404) return 'admin.catalog.error.not-found' as const
  if (status === 422) return 'admin.catalog.error.validation' as const
  return null
}
