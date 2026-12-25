import { getHttpStatus } from "#/routes/-lib/request-error"

import { isUnknownResultError } from "./is-unknown-result-error"

const RETRYABLE_STATUSES = new Set([400, 409, 422, 429])

export const isRetryableFinancialError = (error: unknown) => {
  const status = getHttpStatus(error)
  if (status === null) return false
  if (isUnknownResultError(error)) return false
  return RETRYABLE_STATUSES.has(status)
}
