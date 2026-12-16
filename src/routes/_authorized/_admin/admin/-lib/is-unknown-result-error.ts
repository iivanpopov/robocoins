import { getHttpStatus } from '#/routes/-lib/request-error'

export const isUnknownResultError = (error: unknown) => {
  const status = getHttpStatus(error)
  if (status === null) return true
  if (status === 408) return true
  if (status >= 400 && status <= 499) return false
  return true
}
