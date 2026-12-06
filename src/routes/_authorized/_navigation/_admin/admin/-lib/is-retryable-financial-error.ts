import { getHttpStatus } from '#/routes/-lib'

import { isUnknownResultError } from './is-unknown-result-error'

const RETRYABLE_STATUSES = [400, 409, 422, 429]

export const isRetryableFinancialError = (error: unknown) => {
  const status = getHttpStatus(error)
  if (status === null) return false
  if (isUnknownResultError(error)) return false
  return RETRYABLE_STATUSES.includes(status)
}
