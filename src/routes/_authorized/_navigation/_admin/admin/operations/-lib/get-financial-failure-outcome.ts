import { isSessionError } from '#/routes/-lib/request-error'
import { isRetryableFinancialError } from '#/routes/_authorized/_navigation/_admin/admin/-lib/is-retryable-financial-error'
import { isUnknownResultError } from '#/routes/_authorized/_navigation/_admin/admin/-lib/is-unknown-result-error'

import { getOperationError } from './get-operation-error'

export const getFinancialFailureOutcome = (error: unknown) => {
  const isUnknown = isUnknownResultError(error)

  return {
    isUnknown,
    isRetryable: isRetryableFinancialError(error),
    isSessionError: isSessionError(error),
    errorMessage: getOperationError(error, 'admin.operations.result.error'),
  }
}
