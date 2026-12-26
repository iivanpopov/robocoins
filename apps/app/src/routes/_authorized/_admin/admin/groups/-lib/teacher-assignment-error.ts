import { getHttpStatus } from "#/routes/-lib/request-error"

const UNKNOWN_RESULT_STATUSES = new Set([408, 429, 500, 502, 503, 504])

export const isDefiniteTeacherAssignmentFailure = (error: unknown) => {
  const status = getHttpStatus(error)
  if (status === null) return false
  return status >= 400 && status < 500 && !UNKNOWN_RESULT_STATUSES.has(status)
}
