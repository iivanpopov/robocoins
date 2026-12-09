import { getHttpStatus } from '#/routes/-lib/request-error'

export const getAchievementError = (error: unknown) => {
  const status = getHttpStatus(error)
  if (status === 403) return 'admin.achievements.error.forbidden' as const
  if (status === 404) return 'admin.achievements.error.not-found' as const
  if (status === 422) return 'admin.achievements.error.validation' as const
  return null
}
