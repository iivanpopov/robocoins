import { getHttpStatus } from '#/routes/-lib/request-error'

export const getOperationError = (error: unknown, fallback: string) => {
  const status = getHttpStatus(error)
  if (status === 401) return 'error.session'
  if (status === 403) return 'admin.operations.result.error.forbidden'
  if (status === 404) return 'students.not-found'
  if (status === 409) return 'admin.operations.result.error.conflict'
  if (status === 422) return 'admin.operations.result.error.validation'
  return fallback
}
